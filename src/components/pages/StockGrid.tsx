import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { AgGridReact } from "ag-grid-react";
import axios from "axios";

import type {
  ColDef,
  GridReadyEvent,
  SuppressKeyboardEventParams,
  RowSelectionOptions,
} from "ag-grid-community";

import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";

import PasteBoundary from "../PasteListener";
import dayjs from "dayjs";

const PAGE_SIZE = 20;

const rowSelection: RowSelectionOptions = {
  mode: "multiRow",
  headerCheckbox: true,
};

// Custom hook for managing pasted values
const usePastedValues = () => {
  const pastedValuesRef = useRef<string | null>(null);
  const [pastedValuesTrigger, setPastedValuesTrigger] = useState(0);

  const setPastedValues = (value: string | null) => {
    pastedValuesRef.current = value;
    setPastedValuesTrigger((prev) => prev + 1);
  };

  const getPastedValues = () => pastedValuesRef.current;

  return { getPastedValues, setPastedValues, pastedValuesTrigger };
};

const StockGrid = ({
  filters,
  passProps,
  selectedValues,
  pasteByDiscount,
}: any) => {
  //PASTED FLAG STATE
  const isPasteFilterRef = useRef(false);
  const isFilterChangeRef = useRef(false);

  const [gridData, setGridData] = useState<{ [key: number]: any[] }>({});
  const [gridApi, setGridApi] = useState<any>(null);
  const { getPastedValues, setPastedValues, pastedValuesTrigger } =
    usePastedValues();
  const [gridKey, setGridKey] = useState(0);

  //AUTH TOKEN
  const token =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX25hbWUiOiJWSVBVTEIiLCJ1c2VyX3NlcSI6IjEwNTgyIiwiY29tcF9zZXEiOiIxIiwicm9sZSI6Ik9QRVJBVE9SIiwiZW1wX3NlcSI6Ijc2NjEiLCJlbXBfbmFtZSI6IlZJUFVMQkhBSSBCIEJBVkxBV0FMQSIsImVtcF9zaG9ydF9uYW1lIjoiVkJCMDAiLCJkZXB0X3NlcSI6IjMyNiIsImRlcHRfbmFtZSI6IlBMQU5OSU5HIERFUFQiLCJkZXNpZ25hdGlvbiI6IkNPTVBVVEVSIE9QRVJBVE9SIiwiZnJvbV9kYXRlIjoiMDAwMS0wMS0wMSIsInRvX2RhdGUiOiIwMDAxLTAxLTAxIiwid29ya19yb2xlIjoiIiwiYWxsb3dfY29uZmlybSI6IkZhbHNlIiwiZXhwIjoxNzY4MDI2NzA2LCJpc3MiOiJEWExPbmUiLCJhdWQiOiJEWExPbmVVc2VycyJ9.y05LJdvGk89SOXRaDvGolsM4YjJ0Sf24U2Ayk8wEWk0";

  // Function to format filters for API
  const formatFiltersForAPI = useCallback((filters: any) => {
    const conditions: string[] = [];

    Object.keys(filters).forEach((key) => {
      const values = filters[key];

      if (Array.isArray(values) && values.length > 0) {
        const formattedValues = values
          .filter((v) => v !== null && v !== undefined && v !== "")
          .map((value) => {
            // number or numeric string
            if (!isNaN(Number(value)) && value.toString().trim() !== "") {
              return Number(value);
            }
            // string wrap in single quotes
            return `'${value}'`;
          });

        if (formattedValues.length === 0) return;

        // check if all values are numeric
        const areAllNumeric = formattedValues.every(
          (v) => typeof v === "number"
        );

        // keys jinke liye _seq lagna chahiye
        const SEQ_KEYS = [
          "shape",
          "color",
          "purity",
          "cut",
          "polish",
          "sym",
          "fls",
        ];

        // size, loc, stages jaise fields hamesha direct rahenge
        const fieldName =
          SEQ_KEYS.includes(key) && areAllNumeric ? `${key}_seq` : key;

        conditions.push(`${fieldName} in (${formattedValues.join(",")})`);
      }
    });

    return conditions.join(" and ");
  }, []);

  // 1. Column Definitions
  // const columnDefs = useMemo<ColDef[]>(
  //   () =>
  //     [
  //     { headerName: "Shape", width: 80, field: "shape.name" },
  //     { headerName: "Packet No", width: 90, field: "vpacket_no" },
  //     { headerName: "Color", width: 60, field: "color.name" },
  //     { headerName: "Polish", width: 60, field: "polish.name" },
  //     { headerName: "Lab", width: 60, field: "lab" },
  //   ]
  //   ,
  //   []
  // );
  const columnDefs = useMemo<ColDef[]>(
    () => [
      {
        headerName: "Stage",
        field: "deal_stage",
        width: 60,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Int. Stage",
        field: "deal_int_stage",
        width: 80,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Loc.",
        field: "location",
        width: 50,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Type2 Cert",
        field: "TYPE2_CERT",
        width: 90,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Packet No",
        field: "vpacket_no",
        width: 90,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Name",
        field: "name",
        width: 100,
        cellClass: "left-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Seller Name",
        field: "seller_name",
        width: 100,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "DNA",
        field: "dna",
        width: 50,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "IMG",
        field: "image_link",
        width: 50,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "VID",
        field: "video_link",
        width: 50,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Size",
        field: "pointer_name",
        width: 60,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Pair No",
        field: "pair_no",
        width: 70,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Lab",
        field: "lab",
        width: 50,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Report No",
        field: "report_no",
        width: 100,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Shape",
        field: "shape.name",
        width: 70,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Wgt",
        field: "wgt",
        width: 50,
        headerClass: "center-header",
        cellClass: "right-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(3) : "";
        },
      },
      {
        headerName: "Col",
        field: "color.name",
        width: 70,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Clarity",
        field: "purity.name",
        width: 70,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Cut",
        field: "cut.name",
        width: 50,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Pol",
        field: "polish.name",
        width: 50,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Sym",
        field: "symm.name",
        width: 50,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Fls",
        field: "fls.name",
        width: 50,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Rap.($)",
        field: "rate",
        width: 70,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value
            ? Number(params.value).toLocaleString("en-US", {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              })
            : "";
        },
      },
      {
        headerName: "Cost Disc %",
        field: "cost_disc_per",
        width: 100,
        headerClass: "center-header",
        cellClass: "right-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "Rate",
        field: "cost_rate",
        width: 70,
        headerClass: "center-header",
        cellClass: "right-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "Value",
        field: "cost_value",
        width: 70,
        headerClass: "center-header",
        cellClass: "right-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "our Asking",
        field: "our_disc_per",
        width: 100,
        headerClass: "center-header",
        cellClass: "right-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(3) : "";
        },
      },
      {
        headerName: "Sale",
        field: "limit_disc_per",
        width: 50,
        headerClass: "center-header",
        cellClass: "right-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(3) : "";
        },
      },
      
      {
        // headerName: "Asking",
        headerName: "Our Rate",
        field: "our_net_rate",
        width: 100,
        headerClass: "center-header",
        cellClass: "right-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "Sale",
        field: "limit_rate",
        width: 70,
        headerClass: "center-header",
        cellClass: "right-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "Disc %",
        field: "disc_per",
        width: 100,
        headerClass: "center-header",
        cellClass: "right-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "Net Rate",
        field: "net_rate",
        width: 100,
        headerClass: "center-header",
        cellClass: "right-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "Net Value",
        field: "net_value",
        width: 100,
        headerClass: "center-header",
        cellClass: "right-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "Length",
        field: "length",
        width: 65,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "Width",
        field: "width",
        width: 65,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "Depth",
        field: "depth",
        width: 65,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "Depth %",
        field: "depth_per",
        width: 75,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "Table %",
        field: "table_per",
        width: 75,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "C/A",
        field: "crown_angle",
        width: 50,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "C/H",
        field: "crown_height",
        width: 50,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "P/A",
        field: "pavillion_angle",
        width: 50,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "P/H",
        field: "pavillion_height",
        width: 50,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "Girdle",
        field: "girdle",
        width: 190,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Girdle %",
        field: "girdle_per",
        width: 75,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "Star",
        field: "star",
        width: 50,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "Lower",
        field: "lower",
        width: 60,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "Key To Symbols",
        field: "key_to_symbols",
        width: 250,
        cellClass: "left-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Report Comments",
        field: "report_comments",
        width: 250,
        cellClass: "left-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Comments 1",
        field: "sp_comments_1",
        width: 200,
        cellClass: "left-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Comments 2",
        field: "sp_comments_2",
        width: 200,
        cellClass: "left-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Comments 3",
        field: "sp_comments_3",
        width: 200,
        cellClass: "left-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Shade",
        field: "shade",
        width: 80,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "EC",
        field: "eye_clean",
        width: 80,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Certificate Date",
        field: "report_date",
        width: 120,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? dayjs(params.value).format("DD-MM-YYYY") : "";
        },
      },
      {
        headerName: "Disc %",
        field: "owner_inw_disc_per",
        width: 80,
        headerClass: "center-header",
        cellClass: "right-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(3) : "";
        },
      },
      {
        headerName: "Net Rate",
        field: "owner_inw_net_rate",
        width: 80,
        headerClass: "center-header",
        cellClass: "right-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "Net Value",
        field: "owner_inw_net_value",
        width: 80,
        headerClass: "center-header",
        cellClass: "right-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(2) : "";
        },
      },
      {
        headerName: "Asking",
        field: "our_disc_code",
        width: 70,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Sale",
        field: "limit_disc_code",
        width: 60,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Best Disc",
        field: "best_offer_disc",
        width: 80,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(3) : "";
        },
      },
      {
        headerName: "Last Disc",
        field: "last_offer_disc",
        width: 80,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? Number(params.value).toFixed(3) : "";
        },
      },
      {
        headerName: "Comments",
        field: "comments_1",
        width: 100,
        cellClass: "left-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Color Desc",
        field: "color_desc",
        width: 200,
        cellClass: "left-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Fancy Color",
        field: "fancy_color",
        width: 100,
        cellClass: "left-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Intensity",
        field: "intensity",
        width: 100,
        cellClass: "left-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Overtone",
        field: "overtone",
        width: 100,
        cellClass: "left-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Ref No",
        field: "ref_no",
        width: 100,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Exclusive",
        field: "exclusive",
        width: 80,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Country List",
        field: "pref_country_list",
        width: 150,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Prefix",
        field: "prefix",
        width: 100,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Digital Cert",
        field: "digital_cert",
        width: 90,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Value",
        field: "value",
        width: 100,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Comments",
        field: "seller_comments",
        width: 200,
        cellClass: "left-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Is Check",
        field: "is_cvd_check",
        width: 80,
        headerClass: "center-header",
        cellClass: "center-cell",
        cellRenderer: "agCheckboxCellRenderer",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Date",
        field: "cvd_check",
        width: 80,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? dayjs(params.value).format("DD-MM-YYYY") : "";
        },
      },
      {
        headerName: "Is Check",
        field: "is_certificate_check",
        width: 80,
        headerClass: "center-header",
        cellClass: "center-cell",
        cellRenderer: "agCheckboxCellRenderer",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Date",
        field: "certificate_check",
        width: 80,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? dayjs(params.value).format("DD-MM-YYYY") : "";
        },
      },
      {
        headerName: "Is Check",
        field: "is_inscription_check",
        width: 80,
        headerClass: "center-header",
        cellClass: "center-cell",
        cellRenderer: "agCheckboxCellRenderer",
        sortable: false,
        filter: false,
        editable: false,
      },
      {
        headerName: "Date",
        field: "inscription_check",
        width: 80,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
        valueFormatter: (params) => {
          return params.value ? dayjs(params.value).format("DD-MM-YYYY") : "";
        },
      },
      {
        headerName: "Origin",
        field: "origin",
        width: 100,
        headerClass: "center-header",
        cellClass: "center-cell",
        sortable: false,
        filter: false,
        editable: false,
      },
    ],
    []
  );

  // 2. Default Column Settings
  const defaultColDef = useMemo<ColDef>(
    () => ({
      editable: false,
      suppressKeyboardEvent: (params: SuppressKeyboardEventParams) => {
        return params.event.key === "Enter";
      },
    }),
    []
  );

  // Fetch data with filters - useCallback with proper dependencies
  const fetchDataWithFilters = useCallback(
    async (pageNo: number, params: any) => {
      try {
        const pastedValues = getPastedValues();
        const formattedFilters = formatFiltersForAPI(filters);

        const apiParams: any = {
          page: pageNo,
          limit: PAGE_SIZE,
          pagination: true,
        };

        let finalFixQ = "";

        // Priority 1: Pasted values
        if (pastedValues) {
          finalFixQ = pastedValues;
        }
        // Priority 2: Regular filters (only if no pasted values)
        else if (formattedFilters) {
          finalFixQ = formattedFilters;
        }

        // If we have any filter condition, add it to API params
        if (finalFixQ) {
          apiParams.fixq = finalFixQ;
        }

        console.log("API Params:", apiParams);
        console.log("Final fixq:", finalFixQ);

        const res = await axios.get(
          "http://service.dxl.one/api/v1/dxlstockps",
          {
            params: apiParams,
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const rows = res.data?.results || [];

        if (gridApi && rows.length) {
          const selectedMap = new Set(
            (selectedValues || []).map((r: any) => r.vpacket_no)
          );

          setTimeout(() => {
            gridApi.forEachNode((node: any) => {
              if (node.data && selectedMap.has(node.data.vpacket_no)) {
                node.setSelected(true);
              }
            });
          }, 0);
        }

        let lastRow = -1;
        if (rows.length < PAGE_SIZE) {
          lastRow = (pageNo - 1) * PAGE_SIZE + rows.length;
        }

        // If data is fetched due to paste filter, select all rows
        if (
          isPasteFilterRef.current &&
          getPastedValues() &&
          rows.length &&
          gridApi
        ) {
          setTimeout(() => {
            gridApi.forEachNode((node: any) => {
              if (node.data) {
                node.setSelected(true);
              }
            });
          }, 0);
        }

        // Update grid data
        setGridData((prev) => ({ ...prev, [pageNo]: rows }));

        if (params) {
          params.successCallback(rows, lastRow);
        }

        return rows;
      } catch (err) {
        console.error("Error fetching data:", err);
        if (params) {
          params.successCallback([], 0);
        }
        return [];
      }
    },
    [filters, getPastedValues, formatFiltersForAPI]
  );

  // Handle filter changes AND pasted values changes - FIXED to prevent infinite loop
  useEffect(() => {
    if (gridApi) {
      // Clear cache
      setGridData({});

      // Force grid to refresh with new data source
      const newDataSource = {
        getRows: async (rowParams: any) => {
          const pageNo = Math.floor(rowParams.startRow / PAGE_SIZE) + 1;
          await fetchDataWithFilters(pageNo, rowParams);
        },
      };

      // Set datasource and refresh
      gridApi.setGridOption("datasource", newDataSource);

      // Use setTimeout to avoid immediate re-render
      setTimeout(() => {
        gridApi.refreshInfiniteCache();
      }, 0);
    }
  }, [gridApi, pastedValuesTrigger]);

  // Separate useEffect for filters only
  useEffect(() => {
    if (!gridApi) return;
    if (getPastedValues()) return;
    isFilterChangeRef.current = true;
    // Clear cache
    setGridData({});
    const newDataSource = {
      getRows: async (rowParams: any) => {
        const pageNo = Math.floor(rowParams.startRow / PAGE_SIZE) + 1;
        await fetchDataWithFilters(pageNo, rowParams);
      },
    };

    gridApi.setGridOption("datasource", newDataSource);

    setTimeout(() => {
      gridApi.refreshInfiniteCache();
    }, 0);
  }, [gridApi, JSON.stringify(filters)]);

  // INFINITE SCROLL - onGridReady
  const onGridReady = useCallback(
    (params: GridReadyEvent) => {
      setGridApi(params.api);

      const dataSource = {
        getRows: async (rowParams: any) => {
          const pageNo = Math.floor(rowParams.startRow / PAGE_SIZE) + 1;

          // Check cache first (but only if no filters and no pasted values)
          const hasNoFilters = Object.keys(filters || {}).length === 0;
          const hasNoPastedValues = !getPastedValues();

          if (gridData[pageNo] && hasNoFilters && hasNoPastedValues) {
            rowParams.successCallback(gridData[pageNo], -1);
            return;
          }

          // Fetch data with filters
          await fetchDataWithFilters(pageNo, rowParams);
        },
      };

      params.api.setGridOption("datasource", dataSource);
    },
    [gridData, getPastedValues, fetchDataWithFilters]
  );

  // Handle row selection changes
  const onSelectionChanged = useCallback(() => {
    if (!gridApi) return;

    const selectedRows = gridApi.getSelectedRows();

    passProps((prev: any[]) => {
      const map = new Map<string, any>();

      // 1️⃣ pehle bucket ke saare items rakho (IMPORTANT)
      prev.forEach((r) => {
        map.set(r.vpacket_no, r);
      });

      // 2️⃣ jo ab selected hain → add / update
      selectedRows.forEach((r: any) => {
        map.set(r.vpacket_no, r);
      });

      // 3️⃣ ❌ REMOVE sirf wahi karo jo user ne MANUALLY uncheck kiya
      // (AG Grid uncheck = selectedRows me nahi AND row was visible)
      const visibleIds = new Set<string>();
      gridApi.forEachNodeAfterFilterAndSort((node: any) => {
        if (node.data) visibleIds.add(node.data.vpacket_no);
      });

      visibleIds.forEach((id) => {
        const stillSelected = selectedRows.some(
          (r: any) => r.vpacket_no === id
        );
        if (!stillSelected) {
          map.delete(id);
        }
      });

      return Array.from(map.values());
    });
  }, [gridApi, passProps]);

  //we are using this to track uncheck events
  const onRowSelected = useCallback(
    (event: any) => {
      // sirf user checkbox click kare tab
      if (event.source !== "checkboxSelected") return;

      // agar unchecked hua
      if (!event.node.isSelected()) {
        const packetNo = event.node.data?.vpacket_no;
        if (!packetNo) return;

        passProps((prev: any[]) =>
          prev.filter((r) => r.vpacket_no !== packetNo)
        );
      }
    },
    [passProps]
  );

  // Parse pasted text into packet numbers
  // const parsePacketNumbers = (text: string): string[] => {
  //   return (
  //     text
  //       .split(/\r?\n|\t/)
  //       .map((v) => v.trim())
  //       .filter(Boolean)
  //       // SQL safety
  //       .map((v) => v.replace(/'/g, "''"))
  //   );
  // };

  const parsePastePacketValueMap = (text: string) => {
    const map = new Map<string, number>();
    const packetNos: string[] = [];

    text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .forEach((line) => {
        const [packetNo, value] = line.split(/\s+/);

        if (!packetNo) return;

        packetNos.push(packetNo.replace(/'/g, "''"));

        if (value !== undefined && !isNaN(Number(value))) {
          map.set(packetNo, Number(value));
        }
      });

    return { packetNos, valueMap: map };
  };

  // Build SQL condition for packet numbers
  // const buildPacketFixQ = (packetNos: string[]) => {
  //   if (!packetNos.length) return "";
  //   const quotedValues = packetNos.map((v) => `'${v}'`);
  //   return `(report_no IN (${quotedValues.join(",")}) 
  //          OR vpacket_no IN (${quotedValues.join(",")}))`;
  // };

  const buildPacketFixQ = (packetNos: string[]) => {
  if (!packetNos.length) return "";

  const quoted = packetNos.map(v => `'${v}'`);

  return `(report_no IN (${quoted.join(",")})
           OR vpacket_no IN (${quoted.join(",")}))`;
};


  //HANDLE PASTE EVENT BELOW PASTED VALUES KA FIQ-Q BAN RAHA HAI
  // const handlePaste = (text: string) => {
  //   if (!text.trim()) return;

  //   const packetNos = parsePacketNumbers(text);

  //   if (!packetNos.length) {
  //     console.warn("No valid packet_no found in pasted text");
  //     return;
  //   }

  //   const fixq = buildPacketFixQ(packetNos);
  //   isPasteFilterRef.current = true;
  //   setPastedValues(fixq);
  // };

  const handlePaste = (text: string) => {
  if (!text.trim()) return;

  const { packetNos, valueMap } = parsePastePacketValueMap(text);

  if (!packetNos.length) return;

  // 🔥 SAVE VALUE MAP FOR PARENT
  passProps({
    type: "PASTE_MAP",
    valueMap,
  });

  // 🔥 API FILTER
  const fixq = buildPacketFixQ(packetNos);
  isPasteFilterRef.current = true;
  setPastedValues(fixq);
};


  // CLEAR PASTED VALUES AND REFRESH GRID
  const clearPastedValues = useCallback(() => {
    setPastedValues(null);
    isPasteFilterRef.current = false;

    if (gridApi) {
      gridApi.deselectAll();
      gridApi.refreshInfiniteCache();
    }
  }, [setPastedValues, gridApi]);

  return (
    <div style={{ position: "relative" }}>
      <PasteBoundary onPaste={handlePaste}>
        <div
          className="ag-theme-alpine"
          style={{ height: "360px", width: "100%" }}
        >
          <AgGridReact
            key={gridKey}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            rowModelType="infinite"
            cacheBlockSize={PAGE_SIZE}
            onGridReady={onGridReady}
            rowSelection={rowSelection}
            onSelectionChanged={onSelectionChanged}
            onRowSelected={onRowSelected}
            headerHeight={22}
            rowHeight={20}
            // theme="legacy"
          />
        </div>
      </PasteBoundary>
      {getPastedValues() && (
        <button
          onClick={clearPastedValues}
          style={{
            position: "absolute",
            top: "10px",
            right: "10px",
            zIndex: 1000,
            background: "#ff4444",
            color: "white",
            border: "none",
            padding: "5px 10px",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Clear Paste Filter
        </button>
      )}
    </div>
  );
};

export default StockGrid;
