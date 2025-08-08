import * as React from "react";
import Accordion from "@mui/material/Accordion";
import { Box } from "@mui/material";
import NavigationAid from "./NavigationAid";
import PhotoMap from "./PhotoMap";
import AirService from "./AirService"
import FlightRoute from "./FlightRoute"
import Information from "./Information"
function LayerData() {
  return (
    <Box>
      {/* เครื่องช่วยเดินอากาศ */}
      <Accordion sx={{ boxShadow: "none" }}>
        <NavigationAid />
      </Accordion>

      {/* เส้นทางการบิน */}
      <Accordion sx={{ boxShadow: "none" }}>
        <FlightRoute />
      </Accordion>

      {/* แผนที่ภาพถ่าย */}
      <Accordion sx={{ boxShadow: "none" }}>
        <PhotoMap />
      </Accordion>

      {/* พื้นที่บริการทางเดินอากาศ */}
      <Accordion sx={{ boxShadow: "none" }}>
        <AirService />
      </Accordion>

      

      {/* ข้อมูลที่กี่ยวข้อง */}
      <Accordion sx={{ boxShadow: "none" }}>
        <Information />
      </Accordion>

    </Box>
  );
}

export default LayerData;
