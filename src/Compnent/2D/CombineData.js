import { mockNavaidPoints as navigationAidPoints } from "./NavigationAid";
import { mockNavaidPoints as flightRoutePoints } from "./FlightRoute";
import { mockNavaidPoints as photoMapPoints } from "./PhotoMap";
import { mockNavaidPoints as informationPoints } from "./Information";
import { mockNavaidPoints as airServicePoints } from "./AirService";

export const combinedLayerPoints = [
  ...navigationAidPoints,
  ...flightRoutePoints,
  ...photoMapPoints,
  ...informationPoints,
  ...airServicePoints,
];
