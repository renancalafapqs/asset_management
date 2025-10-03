"use client"

import * as React from "react"

import {
  ColumnDef,
  flexRender,
  getPaginationRowModel,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  SortingState,
  useReactTable,
  type Row
} from "@tanstack/react-table"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table"

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious
} from "@/components/ui/pagination"

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"

import { fontAlata, fontRoboto, fontRopa } from "@/lib/fonts"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Icon from "@/components/ui/icon"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { Menu } from "./menu"
import type { ExchangeColumns } from "@/prisma/types"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"



interface OperationTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
}

export function OperationTable<TData, TValue>({
  columns,
  data
}: OperationTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [activeFilter, setActiveFilter] = React.useState("all");
  const [globalFilter, setGlobalFilter] = React.useState('')
  const [pagination, setPagination] = React.useState({
    pageIndex: 0, //initial page index
    pageSize: 10 //default page size
  });

  const tabClasses = "pb-1 uppercase border-b-2 border-transparent transition-all duration-600 data-[state=active]:shadow-none data-[state=active]:border-primary data-[state=active]:border-b-[3px] rounded-none"


  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      globalFilter,
      pagination
    },
    initialState: {
      columnVisibility: {
        id: false,
        serialnumber: false,
        brand: false,
        contract: false
      }
    }
  })

  const handleRefresh = () => {
    window.location.reload();
  };

  React.useEffect(() => {
    const status = activeFilter === 'all' ? "" : activeFilter;
    table.getColumn('status')?.setFilterValue(status);
  }, [table, activeFilter])

  React.useEffect(() => {
    const totalItems = table.getRowCount();
    totalItems < 10 ? setPagination({ pageIndex: 0, pageSize: totalItems }) : setPagination({ pageIndex: 0, pageSize: 10 })
  }, [table, globalFilter])

  const renderItemsPerPage = () => {
    const totalItems = table.getRowCount();

    if (totalItems === 0) {
      return null
    }

    const options: any = [];

    if (totalItems == 0) {
      options.push(0)
    } else if (totalItems < 10) {
      options.push(totalItems)
    } else if (totalItems < 25) {
      options.push(10, totalItems)
    } else if (totalItems < 50) {
      options.push(10, 25, totalItems)
    } else {
      options.push(10, 25, 50)
    }

    return (
      <>
        <SelectTrigger className="w-[120px] rounded-[15px]">
          <SelectValue placeholder="Itens por Página" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Itens por Página</SelectLabel>
            {options.map((option: number) => (
              <SelectItem key={option} value={String(option)}>
                {option}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </>
    );

  }

  const renderPagination = () => {
    const totalItems = table.getRowCount();

    if (totalItems === 0) {
      return null
    }

    const totalPages = Math.ceil(totalItems / pagination.pageSize);
    const currentPage = pagination.pageIndex + 1;

    // Calcula os números das páginas a serem exibidos
    const pageNumbers = [];
    for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i += 1) {
      pageNumbers.push(i);
    }

    return (
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            onClick={() => table.previousPage()}
            isActive={table.getCanPreviousPage()}
          />
        </PaginationItem>
        {currentPage > 3 && (
          <>
            <PaginationItem
              onClick={() => table.setPageIndex(0)}
            >
              <PaginationLink>1</PaginationLink>
            </PaginationItem>
            {currentPage > 4 && <PaginationItem><PaginationEllipsis /></PaginationItem>}
          </>
        )}
        {pageNumbers.map((pageNumber) => (
          <PaginationItem
            key={pageNumber}
            onClick={() => table.setPageIndex(pageNumber - 1)}
            className={pageNumber === currentPage ? "bg-primary text-primary-foreground" : ""}
          >
            <PaginationLink>{pageNumber}</PaginationLink>
          </PaginationItem>
        ))}
        {currentPage < totalPages - 2 && (
          <>
            {currentPage < totalPages - 3 && <PaginationItem><PaginationEllipsis /></PaginationItem>}
            <PaginationItem
              onClick={() => table.setPageIndex(totalPages - 1)}
            >
              <PaginationLink>{totalPages}</PaginationLink>
            </PaginationItem>
          </>
        )}
        <PaginationItem>
          <PaginationNext
            onClick={() => table.nextPage()}
            isActive={table.getCanNextPage()}
          />
        </PaginationItem>
      </PaginationContent>
    );
  };
  return (
    <div>
      <div className="flex flex-row items-center justify-center lg:justify-between pb-5">
        <Tabs value={activeFilter} onValueChange={setActiveFilter} className="hidden lg:flex">
          <TabsList className="bg-transparent gap-3" defaultValue="all">
            <TabsTrigger value="all" className={cn(fontRopa.className, tabClasses)}>
              <Icon className="mr-2 text-primary">globe</Icon>
              Todos
            </TabsTrigger>
            <TabsTrigger value="NOTSIGNED" className={cn(fontRopa.className, tabClasses)}>
              <Icon className="mr-2 text-info">contract_edit</Icon>
              Pendente
            </TabsTrigger>
            <TabsTrigger value="PAUSED" className={cn(fontRopa.className, tabClasses)}>
              <Icon className="mr-2 text-warning">pause</Icon>
              Pausado
            </TabsTrigger>
            <TabsTrigger value="ACTIVE" className={cn(fontRopa.className, tabClasses)}>
              <Icon className="mr-2 text-success">deployed_code_account</Icon>
              Ativo
            </TabsTrigger>
            <TabsTrigger value="FINISHED" className={cn(fontRopa.className, tabClasses)}>
              <Icon className="mr-2 text-danger">keyboard_return</Icon>
              Finalizado
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex justify-center lg:justify-end w-full">
          <Input
            placeholder="Pesquisar..."
            value={globalFilter ?? ''}
            onChange={(event) =>
              setGlobalFilter(event.target.value)
            }
            className="max-w-sm"
          />
        </div>
      </div>

      <div className="rounded-md mt-5">
        <Table className="mb-5">
          <TableHeader className={cn("justify-start", fontAlata.className)}>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="border-foreground/10 justify-start">
                {headerGroup.headers.map((header) => {
                  if (header.column.columnDef.header) {
                    return (
                      <TableHead key={header.id} className="whitespace-nowrap w-auto">
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                      </TableHead>
                    )
                  }
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody className={fontRoboto.className}>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <Menu key={row.id} row={row as Row<ExchangeColumns>} onTableUpdate={handleRefresh}>
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    className="border-none h-16"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                </Menu>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        <div className="flex items-center justify-between space-x-2 py-4">
          <Select
            value={
              String(table.getState().pagination.pageSize)
            }
            onValueChange={(number) => {
              table.setPageSize(Number(number))
              table.firstPage()
            }}>
            {renderItemsPerPage()}
          </Select>

          <Pagination className="justify-end">
            {renderPagination()}
          </Pagination>
        </div>
      </div>
    </div>
  )
}