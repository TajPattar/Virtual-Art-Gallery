import React, { useState } from "react";
import { Dropdown, DropdownButton, Form, Pagination } from "react-bootstrap";

// inspired from: https://coyleandrew.medium.com/design-better-pagination-a022a3b161e1
// https://gist.github.com/kottenator/9d936eb3e4e3c3e02598?permalink_comment_id=4215826#gistcomment-4215826
const getRange = (start: number, end: number) => {
  const length = end - start + 1;
  return Array.from({ length }, (_, i) => start + i);
};

const clamp = (number: number, lower: number, upper: number) => {
  return Math.min(Math.max(number, lower), upper);
}

const pagination = (
  currentPage: number,
  pageCount: number,
  pagesShown: number,
  MINIMUM_PAGE_SIZE: number = 5,
) => {
  let delta: number;
  currentPage = clamp(currentPage, 1, pageCount);
  pagesShown = clamp(pagesShown, MINIMUM_PAGE_SIZE, pageCount);
  const centerPagesShown = pagesShown - 5;
  const boundaryPagesShown = pagesShown - 3;

  if (pageCount <= pagesShown) {
    delta = pagesShown;
  } else {
    delta =
      currentPage < boundaryPagesShown || currentPage > pageCount - boundaryPagesShown
        ? boundaryPagesShown
        : centerPagesShown;
  }

  const range = {
    start: Math.round(currentPage - delta / 2),
    end: Math.round(currentPage + delta / 2),
  };

  if (range.start - 1 === 1 || range.end + 1 === pageCount) {
    range.start += 1;
    range.end += 1;
  }
  let pages: (string | number)[] =
    currentPage > delta
      ? getRange(Math.min(range.start, pageCount - delta), Math.min(range.end, pageCount))
      : getRange(1, Math.min(pageCount, delta + 1));

  if (currentPage > pageCount - boundaryPagesShown && pageCount > pagesShown) {
    pages = getRange(pageCount - delta, pageCount);
  }

  const withDots = (value: number, pair: (string | number)[]) =>
    pages.length + 1 !== pageCount ? pair : [value];
  const lastPage = pages[pages.length - 1];

  if (pages[0] !== 1) {
    pages = withDots(1, [
      1,
      '...',
    ]).concat(pages);
  }

  if (lastPage && typeof lastPage === "number" && lastPage < pageCount) {
    pages = pages.concat(
      withDots(pageCount, [
        '...',
        pageCount,
      ]),
    );
  }

  return pages;
};

interface PaginationProps {
  page: number;
  setPage: (page: number) => void;
  limit: number;
  setLimit: (limit: number) => void;
  totalPages: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  totalDocs: number;
  scrollRef?: React.RefObject<HTMLDivElement | null>;
}

const LIMITS = [12, 24, 48, 96, 144]

export const PaginationBar: React.FunctionComponent<PaginationProps> = ({
  page,
  setPage,
  limit,
  setLimit,
  totalPages,
  hasPrevPage,
  hasNextPage,
  totalDocs,
  scrollRef
}) => {
  const [pageField, setPageField] = useState<string>("")

  if (totalDocs === 0) return

  const PAGES_SHOWN = 9
  const PAGES_MINIMUM = 5
  const DEFAULT_LIMIT = 48
  const pageNumbers = pagination(page, totalPages, PAGES_SHOWN, PAGES_MINIMUM)

  const handleSetPage = (pageNumber: number) => {
    setPage(pageNumber)
    setPageField("")
    if (scrollRef?.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" })
    }
  }

  return (
    <div className="tw:mt-10 tw:mb-20">
      <Pagination className="justify-content-center">
        <Pagination.Prev disabled={!hasPrevPage} onClick={() => hasPrevPage && handleSetPage(page - 1)} />

        {pageNumbers.map((pageNumber, index) => {
          if (typeof pageNumber === "string") {
            let ellipsePage: number
            if (pageNumbers[index - 1] === 1) {
              ellipsePage = (pageNumbers[index + 1] as number) - 1
            } else {
              ellipsePage = (pageNumbers[index - 1] as number) + 1
            }
            return <Pagination.Ellipsis key={index} onClick={() => handleSetPage(ellipsePage)} />
          }
          return (
            <Pagination.Item key={index} active={pageNumber === page} onClick={() => handleSetPage(pageNumber)}>
              {pageNumber}
            </Pagination.Item>
          )
        })}

        <Pagination.Next disabled={!hasNextPage} onClick={() => hasNextPage && handleSetPage(page + 1)} />
      </Pagination>

      {/* controls - dropdown and input */}
      <div className="d-flex justify-content-center align-items-center tw:space-x-8">
        <div className="d-flex align-items-center tw:space-x-2">
          <label htmlFor="limit" className="tw:font-medium tw:whitespace-nowrap">Result per page</label>
          <Form.Select
            id="limit"
            value={String(limit)}
            onChange={(e) => setLimit((parseInt(e.target.value) ?? "") || DEFAULT_LIMIT)}
          >
            {LIMITS.map((limit, index) => (
              <option key={index} value={limit} >
                {limit}
              </option>
            ))}
          </Form.Select>
        </div>
        <div className="d-flex align-items-center tw:space-x-2">
          <label htmlFor="page" className="tw:font-medium">Page</label>
          <Form.Control
            type="number"
            min={1}
            className="tw:[&::-webkit-inner-spin-button]:appearance-none tw:w-15"
            id="page"
            value={pageField}
            onChange={e => setPageField(e.target.value)}
          />
          <span className="tw:font-bold tw:hover:cursor-pointer" onClick={() => handleSetPage(parseInt(pageField) || 1)}>Go</span>
        </div>
      </div>
    </div>
  )
}