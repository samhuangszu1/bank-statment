import * as XLSX from 'xlsx'

export interface Transaction {
  date: string
  description: string
  amount: number
  balance?: number
}

export interface AccountData {
  account: string
  currency?: string
  transactions: Transaction[]
}

export interface ConversionResult {
  accounts: AccountData[]
}

export function generateExcel(data: ConversionResult, filename: string = 'statement.xlsx') {
  const wb = XLSX.utils.book_new()

  // Flatten all accounts into one sheet with merged Account cells
  const allRows: any[][] = []
  const merges: XLSX.Range[] = []
  
  // Header row
  allRows.push(['Account', 'Currency', 'Date', 'Description', 'Amount', 'Balance'])
  
  let currentRow = 1 // Start after header (0-indexed: row 1 is the first data row)

  data.accounts.forEach((acc) => {
    const startRow = currentRow
    
    acc.transactions.forEach((t, idx) => {
      allRows.push([
        idx === 0 ? acc.account : '', // Only show account on first row
        acc.currency || '',
        t.date,
        t.description,
        t.amount,
        t.balance ?? ''
      ])
      currentRow++
    })
    
    const endRow = currentRow - 1
    
    // Merge Account cell if there are multiple transactions
    if (endRow > startRow) {
      merges.push({ s: { r: startRow, c: 0 }, e: { r: endRow, c: 0 } })
    }
  })

  const ws = XLSX.utils.aoa_to_sheet(allRows)
  
  // Apply merges
  ws['!merges'] = merges
  
  // Auto-width columns
  ws['!cols'] = [
    { wch: 20 }, // Account
    { wch: 10 }, // Currency
    { wch: 12 }, // Date
    { wch: 45 }, // Description
    { wch: 12 }, // Amount
    { wch: 12 }  // Balance
  ]

  XLSX.utils.book_append_sheet(wb, ws, 'Statement')
  XLSX.writeFile(wb, filename)
}
