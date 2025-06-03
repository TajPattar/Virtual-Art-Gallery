function ImageEditPage() {
  /*
  Edit Image Page
  Form for changing title/description/tags, plus button to “confirm changes” and redirect back to individual image page
  */
  return (
    <div>
      <form>
        <input
          type="text"
          placeholder="title"
        />
        <textarea
          type="text"
          placeholder="description"
        />
        Tags: todo
        <button>Confirm changes</button>
      </form>
    </div>
  )
}

export default ImageEditPage