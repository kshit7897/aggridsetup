import { AgGridReact } from "ag-grid-react";
import { useMemo } from "react";

const StockBucket = ({ selectedValues }: any) => {

  const columnDefs = useMemo(() => [
    { headerName: "Shape", field: "shape.name", width: 120 },
    { headerName: "Color", field: "color.name", width: 80 },
    { headerName: "Polish", field: "polish.name", width: 80 },
    { headerName: "Lab", field: "lab", width: 80 },
  ], []);

  return (
    <div className="ag-theme-alpine" style={{ height: 360 }}>
      <AgGridReact
        rowData={selectedValues}
        columnDefs={columnDefs}
        rowSelection="multiple"
        headerHeight={22}
        rowHeight={20}
      />
    </div>
  );
};

export default StockBucket;
