import { generateExcelFile } from '../utils/excelHelper'

export const PRICE_SHEET_HEADERS = [
  'Sr No.',
  'Model Details',
  'Brand',
  'Series',
  'Storage',
  'Ram',
  'A+WARRANTY',
  'A',
  'A-',
  'A-Limited',
  'B+',
  'B',
  'B-',
  'B-Limited',
  'C+',
  'C',
  'C-',
  'C-Limited',
  'D+',
  'D',
  'D-',
  'E',
  'Price Type',
]

export const downloadPriceSheetSample = () => {
  generateExcelFile([], 'gradepricing-sample-file', PRICE_SHEET_HEADERS)
}
