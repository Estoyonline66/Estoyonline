"use client";
import React from "react";
import Table, { Column } from "../ui/table/Table";
import { useTranslation } from "@/contexts/TranslationProvider";

import { priceRows, type CourseData, type PriceProps } from "@/lib/display-prices";

// Define expected type structure for the `price` translation data
interface PriceData {
  title2?: string;
  tables?: {
    extraSpanishColumns?: { key: keyof CourseData; header: string }[];
  };
  courses?: {
    extraSpanishTable?: CourseData[];
  };
}

const ExtraSpanish = ({ prices }: PriceProps) => {
    const { t, language } = useTranslation();
    // fetch price data from translation file
    const Data: PriceData = t("price");


    // Ensure `columns` is properly structured
    const extraSpanishColumns: Column<CourseData>[] =
    Data?.tables?.extraSpanishColumns?.map((col) => ({
        key: col.key, // No need to cast
        header: col.header,
        className: col.key === "course" ? "w-[41%]" : col.key === "price" ? "w-[31%]" : "w-[28%]",
    })) || [];

    // Ensure `data` is correctly structured
    const extraSpanishTable: CourseData[] =
    Data?.courses?.extraSpanishTable || [];

    if (extraSpanishColumns.length === 0 || extraSpanishTable.length === 0) {
      return null;
    }

  return (
    <div className="p-3 md:p-6">
      {/* <h1 className="text-xl font-bold mb-4">{Data?.title2}</h1> */}
      <Table columns={extraSpanishColumns} data={priceRows(extraSpanishTable, prices, language)} />
    </div>
  );
};

export default ExtraSpanish;
