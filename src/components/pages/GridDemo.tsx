// import { AgGridReact } from "ag-grid-react";
// import { useCallback } from "react";
// import axios from "axios";

// import "ag-grid-community/styles/ag-grid.css";
// import "ag-grid-community/styles/ag-theme-alpine.css";

// const GridDemo = () => {
//   const token =
//     "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX25hbWUiOiJBRE1JTiIsInVzZXJfc2VxIjoiMSIsImNvbXBfc2VxIjoiMSIsInJvbGUiOiJBRE1JTiIsImVtcF9zZXEiOiI3MTg3IiwiZW1wX25hbWUiOiJBTkFORCBNQU5PSkJIQUkgQUNIQVJZQSIsImVtcF9zaG9ydF9uYW1lIjoiQU1BMDAiLCJkZXB0X3NlcSI6IjcxNzAiLCJkZXB0X25hbWUiOiJBQ0NPVU5UUyIsImRlc2lnbmF0aW9uIjoiSFIiLCJmcm9tX2RhdGUiOiIwMDAxLTAxLTAxIiwidG9fZGF0ZSI6IjAwMDEtMDEtMDEiLCJ3b3JrX3JvbGUiOiIiLCJhbGxvd19jb25maXJtIjoiRmFsc2UiLCJleHAiOjE3NjcwNzE4NTgsImlzcyI6IkRYTE9uZSIsImF1ZCI6IkRYTE9uZVVzZXJzIn0.tnXaeZTg00Ag313gY0uXsMMuYQwkzPY4RpD3DCRiIE4";

//   const columnDefs:any = [
//     {
//       headerName: "Sr. No.",
//       valueGetter: (params: any) => {
//         if (params.node && params.node.rowIndex != null) {
//           return params.node.rowIndex + 1;
//         }
//         return "";
//       },
//       width: 80,
//       pinned: 'left',
//       suppressMovable: true,
//       sortable: false,
//       filter: false
//     },
//     { headerName: "Shape", valueGetter: (p: any) => p.data?.shape?.name || "" },
//     { headerName: "Color", valueGetter: (p: any) => p.data?.color?.name || "" },
//     { headerName: "Polish", valueGetter: (p: any) => p.data?.polish?.name || "" },
//     { headerName: "Symm", valueGetter: (p: any) => p.data?.symm?.name || "" },
//     { headerName: "Lab", field: "lab" },
//   ];

//   const onGridReady = useCallback((params: any) => {
//     const dataSource = {
//       getRows: async (rowParams: any) => {
//         try {
//           const pageSize = 20;
//           const pageNo = Math.floor(rowParams.startRow / pageSize) + 1;

//           console.log("Fetching page:", pageNo);

//           const res = await axios.get(
//             "http://service.dxl.one/api/v1/dxlstockps",
//             {
//               params: {
//                 page: pageNo,
//                 limit: pageSize,
//                 pagination: true,
//               },
//               headers: {
//                 Authorization: `Bearer ${token}`,
//               },
//             }
//           );

//           const rows = res.data?.results || [];

//           let lastRow = -1;
//           if (rows.length < pageSize) {
//             lastRow = rowParams.startRow + rows.length;
//           }

//           rowParams.successCallback(rows, lastRow);
//         } catch (err) {
//           console.error("API Error", err);
//           rowParams.failCallback();
//         }
//       },
//     };

//     params.api.setGridOption("datasource", dataSource);
//   }, []);

//   return (
//     <div style={{ width: "100%", height: "500px" }}>
//       <div className="ag-theme-alpine" style={{ height: "100%" }}>
//         <AgGridReact
//           columnDefs={columnDefs}
//           rowModelType="infinite"
//           cacheBlockSize={20}
//           maxBlocksInCache={20}
//           infiniteInitialRowCount={20}
//           maxConcurrentDatasourceRequests={1}
//           onGridReady={onGridReady}
//           overlayLoadingTemplate="<span>Loading...</span>"
//           overlayNoRowsTemplate="<span>No Records Found</span>"
//         />
//       </div>
//     </div>
//   );
// };

// export default GridDemo;

import { useCallback, useMemo, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import axios from "axios";

import type {
  ColDef,
  GridReadyEvent,
  CellValueChangedEvent,
  CellKeyDownEvent,
  SuppressKeyboardEventParams,
} from "ag-grid-community";

import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";

const PAGE_SIZE = 20;

const GridDemo = () => {
  const [gridData, setGridData] = useState<{ [key: number]: any[] }>({});
  const token ="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX25hbWUiOiJBRE1JTiIsInVzZXJfc2VxIjoiMSIsImNvbXBfc2VxIjoiMSIsInJvbGUiOiJBRE1JTiIsImVtcF9zZXEiOiI3MTg3IiwiZW1wX25hbWUiOiJBTkFORCBNQU5PSkJIQUkgQUNIQVJZQSIsImVtcF9zaG9ydF9uYW1lIjoiQU1BMDAiLCJkZXB0X3NlcSI6IjcxNzAiLCJkZXB0X25hbWUiOiJBQ0NPVU5UUyIsImRlc2lnbmF0aW9uIjoiSFIiLCJmcm9tX2RhdGUiOiIwMDAxLTAxLTAxIiwidG9fZGF0ZSI6IjAwMDEtMDEtMDEiLCJ3b3JrX3JvbGUiOiIiLCJhbGxvd19jb25maXJtIjoiRmFsc2UiLCJleHAiOjE3NjcyNDM5MTgsImlzcyI6IkRYTE9uZSIsImF1ZCI6IkRYTE9uZVVzZXJzIn0.TbvbLdzvLF1SPb_XbgbABeYmgHVDSGXTBa3JAgJLtz0"
  // 1. Column Definitions
  const columnDefs = useMemo<ColDef[]>(
    () => [
      {
        headerName: "Sr",
        valueGetter: (p) => (p.node?.rowIndex ?? 0) + 1,
        width: 50,
        // pinned: 'left',
        editable: false,
      },
      { headerName: "Shape", width: 120, field: "shape.name" },
      { headerName: "Color", width: 70, field: "color.name" },
      { headerName: "Polish", width: 70, field: "polish.name" },
      { headerName: "Lab", width: 70, field: "lab" },
    ],
    []
  );

  // 2. Default Column Settings (Isme jayega suppressKeyboardEvent)
  const defaultColDef = useMemo<ColDef>(
    () => ({
      editable: true,
      suppressKeyboardEvent: (params: SuppressKeyboardEventParams) => {
        // Enter dabane par AG Grid ka default behavior (cell editing stop) hum handle karenge
        return params.event.key === "Enter";
      },
    }),
    []
  );

  const onCellValueChanged = useCallback((event: CellValueChangedEvent) => {
    const rowIndex = event.node?.rowIndex ?? 0;
    const pageNo = Math.floor(rowIndex / PAGE_SIZE) + 1;
    const indexInPage = rowIndex % PAGE_SIZE;

    setGridData((prev) => {
      const updatedPageData = [...(prev[pageNo] || [])];
      updatedPageData[indexInPage] = { ...event.data };
      return { ...prev, [pageNo]: updatedPageData };
    });
  }, []);

  // 3. ENTER KEY NAVIGATION
  const onCellKeyDown = useCallback((e: CellKeyDownEvent) => {
    // TypeScript fix: Type casting to KeyboardEvent
    const keyboardEvent = e.event as KeyboardEvent;

    if (keyboardEvent?.key === "Enter") {
      const currentCell = e.api.getFocusedCell();
      if (!currentCell) return;

      const displayedColumns = e.api.getAllDisplayedColumns();
      const currentIndex = displayedColumns.findIndex(
        (col) => col.getColId() === currentCell.column.getColId()
      );

      if (currentIndex < displayedColumns.length - 1) {
        // Next Column in same row
        e.api.setFocusedCell(
          currentCell.rowIndex,
          displayedColumns[currentIndex + 1].getColId()
        );
      } else {
        // Next Row, First Column
        e.api.setFocusedCell(
          currentCell.rowIndex + 1,
          displayedColumns[0].getColId()
        );
      }
    }
  }, []);


  const onGridReady = useCallback(
    (params: GridReadyEvent) => {
      const dataSource = {
        getRows: async (rowParams: any) => {
          const pageNo = Math.floor(rowParams.startRow / PAGE_SIZE) + 1;
          if (gridData[pageNo]) {
            rowParams.successCallback(gridData[pageNo], -1);
            return;
          }
          try {
            const res = await axios.get(
              "http://service.dxl.one/api/v1/dxlstockps",
              {
                params: { page: pageNo, limit: PAGE_SIZE, pagination: true },
                headers: { Authorization: `Bearer ${token}` },
              }
            );
            const rows = res.data?.results || [];
            setGridData((prev) => ({ ...prev, [pageNo]: rows }));
            rowParams.successCallback(rows, -1);
          } catch (err) {
            rowParams.failCallback();
          }
        },
      };
      params.api.setGridOption("datasource", dataSource);
    },
    [gridData]
  );

  console.log("Rendered GridDemo", gridData);

  return (
    <div 
    className="ag-theme-alpine" style={{ height: "500px", width: "100%" }}>
      <AgGridReact
        columnDefs={columnDefs}
        defaultColDef={defaultColDef}
        rowModelType="infinite"
        cacheBlockSize={PAGE_SIZE}
        onGridReady={onGridReady}
        onCellValueChanged={onCellValueChanged}
        onCellKeyDown={onCellKeyDown}
        stopEditingWhenCellsLoseFocus={true}
        singleClickEdit={true}
      />
    </div>
  );
};

export default GridDemo;
