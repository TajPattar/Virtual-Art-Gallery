// These will be replaced by server calls
// mockdb is not the final design of the database
import mockdb from "../api/mockdb.json"

const getImageDetailById = async id => {
  return mockdb.images.find(imageObj => imageObj.id === id)
}

export { getImageDetailById };