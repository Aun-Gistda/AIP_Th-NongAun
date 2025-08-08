// import React, { useEffect } from "react";
// import "./Windy.css"

// const WindyMap = () => {
//   useEffect(() => {
//     const leafletCss = document.createElement("link");
//     leafletCss.rel = "stylesheet";
//     leafletCss.href = "https://unpkg.com/leaflet@1.4.0/dist/leaflet.css";
//     document.head.appendChild(leafletCss);

//     const leafletScript = document.createElement("script");
//     leafletScript.src = "https://unpkg.com/leaflet@1.4.0/dist/leaflet.js";
//     leafletScript.async = true;

//     let windyScript;

//     leafletScript.onload = () => {
//       windyScript = document.createElement("script");
//       windyScript.src = "https://api.windy.com/assets/map-forecast/libBoot.js";
//       windyScript.async = true;

//       windyScript.onload = () => {
//   const waitForWindyInit = () => {
//     if (window.windyInit) {
//       window.windyInit(
//         {
//           key: "4AfDGxYwv4qtb9eTQSaUT6kE47XRZ3Ua",
//           lat: 13.75,
//           lon: 100.5,
//           zoom: 6,
//           overlay: "wind",
//           verbose: true,
//           controls: true,
//         },
//         (windyAPI) => {
//           const { map } = windyAPI;
//           if (map && typeof map.on === "function") {
//             map.on("load", () => {
//               console.log("✅ Windy map is fully loaded");
//               // เพิ่ม logic ที่นี่ เช่น เปิด labelsLayer
//             });
//           } else {
//             console.error("❌ Map not ready or map.on is not a function");
//           }
//         }
//       );
//     } else {
//       setTimeout(waitForWindyInit, 500);
//     }
//   };
//   waitForWindyInit();
// };

//       document.body.appendChild(windyScript);
//     };

//     document.body.appendChild(leafletScript);

//     return () => {
//       document.head.removeChild(leafletCss);
//       if (leafletScript.parentNode) {
//         document.body.removeChild(leafletScript);
//       }
//       if (windyScript && windyScript.parentNode) {
//         document.body.removeChild(windyScript);
//       }
//     };
//   }, []);

//   return (
//     <div
//       id="windy"
//       style={{
//         width: "100%",
//         height: "100vh",
//         position: "absolute",
//         pointerEvents: "none",
//         zIndex: "500",
//         opacity: "0.5",
//       }}
//     />
//   );
// };

// export default WindyMap;

import React, { useEffect, useRef } from "react";
import "./Windy.css";

const WindyMap = () => {
  const windyAPIRef = useRef(null);
  const windyScriptRef = useRef(null);
  const leafletScriptRef = useRef(null);
  const leafletCssRef = useRef(null);

  useEffect(() => {
    // โหลด Leaflet CSS
    const leafletCss = document.createElement("link");
    leafletCss.rel = "stylesheet";
    leafletCss.href = "https://unpkg.com/leaflet@1.4.0/dist/leaflet.css";
    document.head.appendChild(leafletCss);
    leafletCssRef.current = leafletCss;

    // โหลด Leaflet JS
    const leafletScript = document.createElement("script");
    leafletScript.src = "https://unpkg.com/leaflet@1.4.0/dist/leaflet.js";
    leafletScript.async = true;
    leafletScriptRef.current = leafletScript;

    leafletScript.onload = () => {
      const windyScript = document.createElement("script");
      windyScript.src = "https://api.windy.com/assets/map-forecast/libBoot.js";
      windyScript.async = true;
      windyScriptRef.current = windyScript;

      windyScript.onload = () => {
        const waitForWindyInit = () => {
          if (window.windyInit) {
            // เคลียร์ container ก่อนสร้างแผนที่ใหม่
            const container = document.getElementById("windy");
            if (container) {
              container.innerHTML = "";
              if (container._leaflet_id) container._leaflet_id = null;
            }

            window.windyInit(
              {
                key: "4AfDGxYwv4qtb9eTQSaUT6kE47XRZ3Ua",
                lat: 13.75,
                lon: 100.5,
                zoom: 6,
                overlay: "wind",
                verbose: true,
                controls: true,
              },
              (windyAPI) => {
                windyAPIRef.current = windyAPI;
                const { map } = windyAPI;
                if (map && typeof map.on === "function") {
                  map.on("load", () => {
                    console.log("✅ Windy map is fully loaded");
                    // ที่นี่ไม่มีเพิ่มเลเยอร์เสริมใด ๆ
                  });
                } else {
                  console.error("❌ Map not ready or map.on is not a function");
                }
              }
            );
          } else {
            setTimeout(waitForWindyInit, 500);
          }
        };
        waitForWindyInit();
      };

      document.body.appendChild(windyScript);
    };

    document.body.appendChild(leafletScript);

    return () => {
      // Cleanup
      const container = document.getElementById("windy");
      if (container) {
        container.innerHTML = "";
        if (container._leaflet_id) container._leaflet_id = null;
      }
      if (leafletCssRef.current && leafletCssRef.current.parentNode) {
        document.head.removeChild(leafletCssRef.current);
      }
      if (leafletScriptRef.current && leafletScriptRef.current.parentNode) {
        document.body.removeChild(leafletScriptRef.current);
      }
      if (windyScriptRef.current && windyScriptRef.current.parentNode) {
        document.body.removeChild(windyScriptRef.current);
      }
      windyAPIRef.current = null;
    };
  }, []);

  return (
    <div
      id="windy"
      style={{
        width: "100%",
        height: "100vh",
        position: "absolute",
        pointerEvents: "none",
        zIndex: "500",
        opacity: "0.5",
      }}
    />
  );
};

export default WindyMap;
