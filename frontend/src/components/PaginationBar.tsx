import React from "react";
import { Pagination } from "react-bootstrap";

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
  totalPages: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  onPageChange: (nextPage: number) => void
}

export const PaginationBar: React.FunctionComponent<PaginationProps> = ({
  page,
  totalPages,
  hasPrevPage,
  hasNextPage,
  onPageChange
}) => {
  const PAGES_SHOWN = 9
  const PAGES_MINIMUM = 7
  const pageNumbers = pagination(page, totalPages, PAGES_SHOWN, PAGES_MINIMUM)

  return (
    <Pagination className="justify-content-center tw:mt-10 tw:mb-20">
      <Pagination.Prev disabled={!hasPrevPage} onClick={() => hasPrevPage && onPageChange(page - 1)} />

      {pageNumbers.map((pageNumber, index) => {
        if (typeof pageNumber === "string") {
          const prev = pageNumbers[index - 1]
          const ellipseNumber = typeof prev === "number" ? prev + 1 : page + 1
          return <Pagination.Ellipsis key={index} onClick={() => onPageChange(ellipseNumber)} />
        }
        return (
          <Pagination.Item key={index} active={pageNumber === page} onClick={() => { onPageChange(pageNumber) }}>
            {pageNumber}
          </Pagination.Item>
        )
      })}

      <Pagination.Next disabled={!hasNextPage} onClick={() => hasNextPage && onPageChange(page + 1)} />
    </Pagination>
  )
}