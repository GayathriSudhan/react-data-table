import React, { useEffect, useMemo, useState } from "react";
import {
    useTable,
    useExpanded
} from "react-table";

export default function CategoryTable() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        setLoading(true);
        fetch("/data.json")
            .then((res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then((json) => {
                setData(json || []);
                setError(null);
            })
            .catch((err) => {
                setError(err.message || "Failed to load");

            })
            .finally(() => {
                setLoading(false)
            });

    }, []);

    const columns = useMemo(() => [
        {
            id: "expander",
            Header: "",
            Cell: ({ row }) => {
                return row.canExpand ? (
                    <span
                        {...row.getToggleRowExpandedProps({
                            style: {
                                cursor: "pointer",
                                paddingLeft: `${row.depth * 1}rem`
                            }
                        })}
                    >
                        {row.isExpanded ? "v" : " >"}
                    </span>) :
                    (<span style={{ paddingLeft: `${row.depth * 1}rem` }}>.</span>
                    );
            },
            width: 40
        },
        {
            Header: "ID",
            accessor: "id"
        },
        {
            Header: "Label",
            accessor: "label"
        },
        {
            Header: "Value",
            accessor: "value",
            Cell: ({ value }) =>
                typeof value == "number" ? value.toLocaleString() : value

        }
    ], []);

    // react table

    const {
        getTableProps,
        getTableBodyProps,
        headerGroups,
        rows,
        prepareRow,
        state: tableState
    } = useTable(
        {
            columns,
            data,
            getSubRows: (row) => row.children || []
        },
        useExpanded
    );

    if (loading) return <div>Loading Table Data</div>
    if (error) return <div style={{ color: "red" }}> </div>

    return (
        <div style={{ overflowX: "auto" }}>
            <table
                {...getTableProps()}
                style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontFamily: "system-ui"
                }}>
                <thead>
                    {headerGroups.map((headerGroup) => (
                        <tr
                            {...headerGroup.getHeaderGroupProps()}
                            style={{
                                textAlign: "left",
                                borderBottom: "2px solid #eee",
                                backgroud: "#fafafa"
                            }}
                        >
                            {headerGroup.headers.map((column) => (
                                <th
                                    {...columns.getHeaderProps()}
                                    style={{
                                        padding: "8px 12px",
                                        fontWeight: 600,
                                        fontSize: 14,
                                        width: column.width
                                    }}
                                >
                                    {columns.render("Header")}
                                </th>
                            ))}
                        </tr>
                    ))}
                </thead>
                <tbody {...getTableBodyProps()}>
                    {rows.map((row) => {
                        prepareRow(row);
                        return (
                            <tr
                                {...row.getRowProps()}
                                style={{
                                    borderBottom: "1px solid #f1f1f1"
                                }}>
                                {row.cells.map((cell) => (
                                    <td
                                        {...cell.getCellProps()}
                                        style={{
                                            padding: "10px 12px",
                                            verticalAlign: "middle"
                                        }}
                                    >
                                        {cell.render("Cell")}
                                    </td>
                                ))}
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    );

}