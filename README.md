# gst-invoice-generator

Browser-based Indian GST invoice generator with automatic CGST/SGST vs IGST split, HSN codes, Indian Rupee words, PDF download, and CSV history export.

## Features

- Automatic **CGST + SGST** (intra-state) vs **IGST** (inter-state) tax calculation by state code.
- HSN/SAC codes and per-item GST slabs (`0%`, `5%`, `12%`, `18%`, `28%`).
- Converts grand totals into Indian numbering words (`Lakh`, `Crore`, `Paise`).
- Downloads formatted PDFs directly in the browser using `jsPDF`.
- Saves customers, catalog items, and invoice history in `localStorage` + exports history to CSV.

![gst-invoice-generator demo](docs/demo.svg)

## Install

```bash
cd projects/gst-invoice-generator
npm install
npm run build
```

## Usage

Start the local web app:

```bash
npm run dev
```

Or preview the production build:

```bash
npm run preview
```

## Running tests

```bash
npm test
```

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for setup and commit guidelines.

### Good first issues

1. Add a Seller Profile persistence key in `localStorage` so seller GSTIN and address are remembered across reloads.
2. Add an optional Cess (%) column or discount field per line item.
3. Add a Print-friendly CSS layout (`window.print()`) alongside the jsPDF download.

## Roadmap

- [ ] JSON backup / restore for customers, items, and invoice history
- [ ] Optional logo image upload on PDF header
- [ ] GSTR-1 summary export format
