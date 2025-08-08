import React, { useEffect, useState } from "react";
import { TextField, MenuItem, Stack, Typography } from "@mui/material";
import axios from "axios";

const inputStyle = {}; // ปรับตามสไตล์คุณ
const API_KEY = "ajp-gistda";

const EmployeeSelector = ({ registerRefs, errors }) => {
  const [options, setOptions] = useState({
    department: [],
    division: [],
    section: [],
  });

  const [selected, setSelected] = useState({
    department: "",
    division: "",
    section: "",
  });

  // Load lv1 (department)
  useEffect(() => {
    axios
      .get("/strucLv1", {
        headers: { "x-api-key": API_KEY },
      })
      .then((res) => {
        const list = res.data.data.map((item) => ({
          label: item.lv1,
          value: item.lvlid,
        }));
        setOptions((prev) => ({ ...prev, department: list }));
      });
  }, []);

  // Load lv2 (division) when department changes
  useEffect(() => {
    if (!selected.department) return;
    axios
      .get(`/strucV2?lv1=${selected.department}`, {
        headers: { "x-api-key": API_KEY },
      })
      .then((res) => {
        const list = res.data.data.map((item) => ({
          label: item.lv2,
          value: item.lv2id,
        }));
        setOptions((prev) => ({ ...prev, division: list }));
        setSelected((prev) => ({ ...prev, division: "", section: "" }));
      });
  }, [selected.department]);

  // Load lv3 (section) when division changes
  useEffect(() => {
    if (!selected.department || !selected.division) return;
    axios
      .get(
        `/strucV3?lv1=${selected.department}&lv2=${selected.division}`,
        {
          headers: { "x-api-key": API_KEY },
        }
      )
      .then((res) => {
        const list = res.data.data.map((item, index) => ({
          label: item.lv3,
          value: index.toString(), // หรือ gen id เองถ้าไม่มี
        }));
        setOptions((prev) => ({ ...prev, section: list }));
        setSelected((prev) => ({ ...prev, section: "" }));
      });
  }, [selected.division]);

  const fields = [
    { label: "สังกัด", field: "department", placeholder: "" },
    { label: "ฝ่าย / สำนัก", field: "division", placeholder: "กอง" },
    { label: "กลุ่มงาน / ศูนย์ / กอง", field: "section", placeholder: "ฝ่าย" },
  ];

  return (
    <>
      {fields.map(({ label, field, placeholder }) => (
        <Stack spacing={1} key={field}>
          <Typography fontSize={14} fontWeight="medium" color="#0756A4">
            {label}
          </Typography>
          <TextField
            select
            placeholder={placeholder}
            fullWidth
            inputRef={registerRefs[field]}
            error={!!errors[field]}
            helperText={errors[field]}
            value={selected[field]}
            onChange={(e) =>
              setSelected((prev) => ({ ...prev, [field]: e.target.value }))
            }
            sx={inputStyle}
          >
            {options[field].map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>
        </Stack>
      ))}
    </>
  );
};

export default EmployeeSelector;
