import React from 'react'

import Map from "./Map2d"

import WindyMap from './Windy.jsx';


const Dashboard_Map2d = () => {
  return (
    <>
      <div className="map_2D">
        <Map />
        {/* <WindyMap /> */}
      </div>
    </>
  );
}

export default Dashboard_Map2d