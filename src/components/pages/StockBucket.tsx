import { AgGridReact } from "ag-grid-react";
import dayjs from "dayjs";
import { useMemo } from "react";
import { CommonCalcu } from "../common/calculate/CommonCalcu";

const StockBucket = ({ selectedValues,onRowRecalc }: any) => {

  // const columnDefs = useMemo(() => [
  //   { headerName: "Shape", field: "shape.name", width: 120 },
  //   { headerName: "Color", field: "color.name", width: 80 },
  //   { headerName: "Polish", field: "polish.name", width: 80 },
  //   { headerName: "Lab", field: "lab", width: 80 },
  // ], []);
  const columnDefs = useMemo(() => [
   {
    headerName: 'Stage',
    field: 'deal_stage',
    width: 60,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Int. Stage',
    field: 'deal_int_stage',
    width: 80,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Loc.',
    field: 'location',
    width: 50,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Type2 Cert',
    field: 'TYPE2_CERT',
    width: 90,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Packet No',
    field: 'vpacket_no',
    width: 90,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Name',
    field: 'name',
    width: 100,
    cellClass: 'left-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Seller Name',
    field: 'seller_name',
    width: 100,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'DNA',
    field: 'dna',
    width: 50,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'IMG',
    field: 'image_link',
    width: 50,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'VID',
    field: 'video_link',
    width: 50,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Size',
    field: 'pointer_name',
    width: 60,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Pair No',
    field: 'pair_no',
    width: 70,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Lab',
    field: 'lab',
    width: 50,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Report No',
    field: 'report_no',
    width: 100,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Shape',
    field: 'shape.name',
    width: 70,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Wgt',
    field: 'wgt',
    width: 50,
    headerClass: 'center-header',
    cellClass: 'right-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(3) : '';
    }
  },
  {
    headerName: 'Col',
    field: 'color.name',
    width: 70,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Clarity',
    field: 'purity.name',
    width: 70,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Cut',
    field: 'cut.name',
    width: 50,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Pol',
    field: 'polish.name',
    width: 50,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Sym',
    field: 'symm.name',
    width: 50,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Fls',
    field: 'fls.name',
    width: 50,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Rap.($)',
    field: 'rate',
    width: 70,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toLocaleString('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }) : '';
    }
  },
  {
    headerName: 'Cost Disc %',
    field: 'cost_disc_per',
    width: 100,
    headerClass: 'center-header',
    cellClass: 'right-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(2) : '';
    }
  },
  {
    headerName: 'Rate',
    field: 'cost_rate',
    width: 70,
    headerClass: 'center-header',
    cellClass: 'right-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(2) : '';
    }
  },
  {
    headerName: 'Value',
    field: 'cost_value',
    width: 70,
    headerClass: 'center-header',
    cellClass: 'right-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(2) : '';
    }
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
        editable: true,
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
        editable: true,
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
    headerName: 'Length',
    field: 'length',
    width: 65,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(2) : '';
    }
  },
  {
    headerName: 'Width',
    field: 'width',
    width: 65,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(2) : '';
    }
  },
  {
    headerName: 'Depth',
    field: 'depth',
    width: 65,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(2) : '';
    }
  },
  {
    headerName: 'Depth %',
    field: 'depth_per',
    width: 75,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(2) : '';
    }
  },
  {
    headerName: 'Table %',
    field: 'table_per',
    width: 75,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(2) : '';
    }
  },
  {
    headerName: 'C/A',
    field: 'crown_angle',
    width: 50,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(2) : '';
    }
  },
  {
    headerName: 'C/H',
    field: 'crown_height',
    width: 50,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(2) : '';
    }
  },
  {
    headerName: 'P/A',
    field: 'pavillion_angle',
    width: 50,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(2) : '';
    }
  },
  {
    headerName: 'P/H',
    field: 'pavillion_height',
    width: 50,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(2) : '';
    }
  },
  {
    headerName: 'Girdle',
    field: 'girdle',
    width: 190,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Girdle %',
    field: 'girdle_per',
    width: 75,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(2) : '';
    }
  },
  {
    headerName: 'Star',
    field: 'star',
    width: 50,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(2) : '';
    }
  },
  {
    headerName: 'Lower',
    field: 'lower',
    width: 60,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(2) : '';
    }
  },
  {
    headerName: 'Key To Symbols',
    field: 'key_to_symbols',
    width: 250,
    cellClass: 'left-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Report Comments',
    field: 'report_comments',
    width: 250,
    cellClass: 'left-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Comments 1',
    field: 'sp_comments_1',
    width: 200,
    cellClass: 'left-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Comments 2',
    field: 'sp_comments_2',
    width: 200,
    cellClass: 'left-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Comments 3',
    field: 'sp_comments_3',
    width: 200,
    cellClass: 'left-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Shade',
    field: 'shade',
    width: 80,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'EC',
    field: 'eye_clean',
    width: 80,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Certificate Date',
    field: 'report_date',
    width: 120,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: string | number | Date | dayjs.Dayjs | null | undefined; }) => {
      return params.value ? dayjs(params.value).format('DD-MM-YYYY') : '';
    }
  },
  {
    headerName: 'Disc %',
    field: 'owner_inw_disc_per',
    width: 80,
    headerClass: 'center-header',
    cellClass: 'right-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(3) : '';
    }
  },
  {
    headerName: 'Net Rate',
    field: 'owner_inw_net_rate',
    width: 80,
    headerClass: 'center-header',
    cellClass: 'right-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(2) : '';
    }
  },
  {
    headerName: 'Net Value',
    field: 'owner_inw_net_value',
    width: 80,
    headerClass: 'center-header',
    cellClass: 'right-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(2) : '';
    }
  },
  {
    headerName: 'Asking',
    field: 'our_disc_code',
    width: 70,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Sale',
    field: 'limit_disc_code',
    width: 60,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Best Disc',
    field: 'best_offer_disc',
    width: 80,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(3) : '';
    }
  },
  {
    headerName: 'Last Disc',
    field: 'last_offer_disc',
    width: 80,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: any; }) => {
      return params.value ? Number(params.value).toFixed(3) : '';
    }
  },
  {
    headerName: 'Comments',
    field: 'comments_1',
    width: 100,
    cellClass: 'left-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Color Desc',
    field: 'color_desc',
    width: 200,
    cellClass: 'left-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Fancy Color',
    field: 'fancy_color',
    width: 100,
    cellClass: 'left-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Intensity',
    field: 'intensity',
    width: 100,
    cellClass: 'left-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Overtone',
    field: 'overtone',
    width: 100,
    cellClass: 'left-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Ref No',
    field: 'ref_no',
    width: 100,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Exclusive',
    field: 'exclusive',
    width: 80,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Country List',
    field: 'pref_country_list',
    width: 150,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Prefix',
    field: 'prefix',
    width: 100,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Digital Cert',
    field: 'digital_cert',
    width: 90,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Value',
    field: 'value',
    width: 100,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Comments',
    field: 'seller_comments',
    width: 200,
    cellClass: 'left-cell',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Is Check',
    field: 'is_cvd_check',
    width: 80,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    cellRenderer: 'agCheckboxCellRenderer',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Date',
    field: 'cvd_check',
    width: 80,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: string | number | Date | dayjs.Dayjs | null | undefined; }) => {
      return params.value ? dayjs(params.value).format('DD-MM-YYYY') : '';
    }
  },
  {
    headerName: 'Is Check',
    field: 'is_certificate_check',
    width: 80,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    cellRenderer: 'agCheckboxCellRenderer',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Date',
    field: 'certificate_check',
    width: 80,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: string | number | Date | dayjs.Dayjs | null | undefined; }) => {
      return params.value ? dayjs(params.value).format('DD-MM-YYYY') : '';
    }
  },
  {
    headerName: 'Is Check',
    field: 'is_inscription_check',
    width: 80,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    cellRenderer: 'agCheckboxCellRenderer',
    sortable: false,
    filter: false,
    editable: false
  },
  {
    headerName: 'Date',
    field: 'inscription_check',
    width: 80,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false,
    valueFormatter: (params: { value: string | number | Date | dayjs.Dayjs | null | undefined; }) => {
      return params.value ? dayjs(params.value).format('DD-MM-YYYY') : '';
    }
  },
  {
    headerName: 'Origin',
    field: 'origin',
    width: 100,
    headerClass: 'center-header',
    cellClass: 'center-cell',
    sortable: false,
    filter: false,
    editable: false
  }
  ], []);


 const onCellValueChanged = (params: any) => {
  const { data, colDef, newValue, oldValue } = params;

  if (Number(newValue) === Number(oldValue)) return;
  
  if (!data || newValue == null) return;

  const rate = Number(data.rate || 0);
  const wgt = Number(data.wgt || 0);

  let updatedRow = { ...data };

  // 👉 Discount edited
  if (colDef.field === "disc_per") {
    updatedRow = {
      ...data,
      ...CommonCalcu(rate, wgt, Number(newValue), "DISCOUNT"),
    };
  }

  // 👉 Net rate edited
  if (colDef.field === "our_net_rate" || colDef.field === "net_rate") {
    updatedRow = {
      ...data,
      ...CommonCalcu(rate, wgt, Number(newValue), "NET_RATE"),
    };
  }

  onRowRecalc(updatedRow);
};




  return (
    <div className="ag-theme-alpine" style={{ height: 360 }}>
      <AgGridReact
        rowData={selectedValues}
        columnDefs={columnDefs}
        rowSelection="multiple"
        onCellValueChanged={onCellValueChanged}
        headerHeight={22}
        rowHeight={20}
      />
    </div>
  );
};

export default StockBucket;
