// TODO: put these in docker env
// on prod: delete this file

const SERVER_URL = "http://localhost:5001/api"
const SERVER_STATIC_URL = `${SERVER_URL}/static` // for local images
const ML_URL = "http://127.0.0.1:8000"

export { SERVER_URL, SERVER_STATIC_URL, ML_URL }