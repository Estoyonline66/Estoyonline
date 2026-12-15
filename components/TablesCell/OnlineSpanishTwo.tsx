"use client";
import React from "react";
import Table, { Column } from "../ui/table/Table";
import { useTranslation } from "@/contexts/TranslationProvider";

import { priceRows, type CourseData, type PriceProps } from "@/lib/display-prices";

// Define expected type structure for the `price` translation data
interface PriceData {
  title?: string;
  tables?: {
    onlineSpanishTwoColumns?: { key: keyof CourseData; header: string }[];
  };
  courses?: {
    onlineSpanishTwoTable?: CourseData[];
  };
}

const OnlineSpanishTwo = ({ prices }: PriceProps) => {
    const { t, language } = useTranslation();
      // fetch price data from translation file
      const Data: PriceData = t("price");
    
    
      // Ensure `columns` is properly structured
      const onlineSpanishTwoColumns: Column<CourseData>[] =
        Data?.tables?.onlineSpanishTwoColumns?.map((col) => ({
          key: col.key, // No need to cast
          header: col.header,
          className: col.key === "course" ? "w-[41%]" : col.key === "price" ? "w-[31%]" : "w-[28%]",
        })) || [];
    
      // Ensure `data` is correctly structured
      const onlineSpanishTwoTables: CourseData[] =
        Data?.courses?.onlineSpanishTwoTable || [];
  return (
    <div className="p-3 md:p-6">
      {/* <h1 className="text-xl font-bold mb-4">{Data?.title}</h1> */}
      <Table columns={[...onlineSpanishTwoColumns]} data={priceRows(onlineSpanishTwoTables, prices, language)} />
    </div>
  );
};

export default OnlineSpanishTwo;
