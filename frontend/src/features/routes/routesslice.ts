import { RootState } from "@/app/store"
import { createSlice, PayloadAction } from "@reduxjs/toolkit"

// hash map of key TO to value FROM - mainly for back button so we don't need to store FROM to TO
interface RouteMapState {
  map: Record<string, string>
}

const initialState: RouteMapState = {
  map: {}
}

// for debugging
const printMap = (map: Record<string, string>) => {
  console.log("CURRENT MAP: ");
  for (const [key, value] of Object.entries(map)) {
    console.log(`Key: ${key}, Value: ${value}`);
  }
}

const routesSlice = createSlice({
  name: "routes",
  initialState,
  reducers: {
    setPreviousRoute: (state, action: PayloadAction<{ to: string, from: string }>) => {
      const { to, from } = action.payload
      state.map[to] = from

      // TODO: prune map after some size OR ignore the ones we don't care about
      printMap(state.map)
    },
  },
})

export const { setPreviousRoute } = routesSlice.actions
export default routesSlice.reducer

export const selectRouteMap = (state: RootState) => state.routes.map