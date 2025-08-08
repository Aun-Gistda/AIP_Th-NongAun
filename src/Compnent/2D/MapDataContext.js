import { createContext } from "react";

const MapDataContext = createContext({
  geoData: [],
  setGeoData: () => {},
  uploadedFiles: [],
  setUploadedFiles: () => {},
  activeLayers: [],
  setActiveLayers: () => {},
  selectedFiles: [],
  setSelectedFiles: () => {},
  fileCheckResults: [],
  setFileCheckResults: () => {},
});

export default MapDataContext;
