import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';

const LegendsContext2D = createContext();

const LegendsProvider = ({ children }) => {
  // โหลดจาก localStorage ตอน initialize
  const [activeLegends, setActiveLegends] = useState(() => {
    // ถ้ามี global legends key ที่ต้องการโหลดตอนเริ่มต้น
    // แต่เนื่องจาก id แต่ละ component ต่างกัน ให้เป็น array ว่างก่อน
    return [];
  });
  
  // ฟังก์ชันโหลดจาก localStorage
  const loadLegendsFromStorage = useCallback((legendsKey) => {
    try {
      const stored = localStorage.getItem(legendsKey);
      if (stored) {
        const parsedLegends = JSON.parse(stored);
        if (Array.isArray(parsedLegends)) {
          setActiveLegends(parsedLegends);
          return parsedLegends;
        }
      }
    } catch (error) {
      console.warn('Failed to load legends from localStorage:', error);
      localStorage.removeItem(legendsKey);
    }
    setActiveLegends([]); // ถ้าโหลดไม่ได้ให้เซ็ตเป็น array ว่าง
    return [];
  }, []);

  // ฟังก์ชันบันทึกลง localStorage
  const saveLegendsToStorage = useCallback((legends, legendsKey) => {
    try {
      localStorage.setItem(legendsKey, JSON.stringify(legends));
      localStorage.setItem(`${legendsKey}_count`, legends.length.toString());
    } catch (error) {
      console.warn('Failed to save legends to localStorage:', error);
    }
  }, []);

  // ฟังก์ชันอัปเดต legends พร้อมบันทึก localStorage
  const updateLegends = useCallback((newLegends, source, legendsKey) => {
    setActiveLegends((prev) => {
      const filtered = prev.filter((legend) => legend.source !== source);
      const updated = [...filtered, ...newLegends];
      
      // บันทึกลง localStorage
      saveLegendsToStorage(updated, legendsKey);
      
      return updated;
    });
  }, [saveLegendsToStorage]);

  // ฟังก์ชันเคลียร์ legends ทั้งหมด
  const clearAllLegends = useCallback((legendsKey) => {
    setActiveLegends([]);
    try {
      localStorage.removeItem(legendsKey);
      localStorage.removeItem(`${legendsKey}_count`);
    } catch (error) {
      console.warn('Failed to clear legends from localStorage:', error);
    }
  }, []);

  // ฟังก์ชันเคลียร์ legends ตาม source
  const clearLegendsBySource = useCallback((source, legendsKey) => {
    setActiveLegends((prev) => {
      const updated = prev.filter((legend) => legend.source !== source);
      saveLegendsToStorage(updated, legendsKey);
      return updated;
    });
  }, [saveLegendsToStorage]);

  const value = {
    activeLegends,
    setActiveLegends,
    updateLegends,
    clearAllLegends,
    clearLegendsBySource,
    loadLegendsFromStorage,
    saveLegendsToStorage
  };

  return (
    <LegendsContext2D.Provider value={value}>
      {children}
    </LegendsContext2D.Provider>
  );
};

const useLegends = () => {
  const context = useContext(LegendsContext2D);
  if (!context) {
    throw new Error('useLegends must be used within a LegendsProvider');
  }
  return context;
};

export { LegendsContext2D, LegendsProvider, useLegends };