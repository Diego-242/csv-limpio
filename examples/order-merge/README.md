# Merge Excel and CSV files into one checked workbook

**Which orders should count twice?** Two exports contain order A102. Removing one copy would change the total by $12. The workbook flags both rows so you can check them before changing the figures.

### Sample delivery · fictional sales data

| Source | Rows in → out | Input | Output | Difference |
|---|---:|---:|---:|---:|
| shop.csv | 3 → 3 | $48 | $48 | $0 |
| market.csv | 3 → 3 | $44 | $44 | $0 |
| **Combined** | **6 → 6** | **$92** | **$92** | **$0** |

The $92 is the sum of imported rows. If the store confirms A102 is a duplicate, the adjusted total is $80. A103 also has a $12 notebook purchase and a separate ID. It stays in the file.

### What you receive

- **Orders** combines all rows and identifies the original file.
- **Checks** compares row counts and one agreed numeric total per source.
- **Review** lists repeated IDs side by side for a decision.

### Run the [Python demo](merge_demo.py)

From this folder with Python installed, run the following commands in a fresh directory. The demo writes or replaces `orders-demo.xlsx` using two embedded CSV samples.

```sh
python -m pip install pandas xlsxwriter
python merge_demo.py
```

### Request a merge on Fiverr

Send the file count, approximate total rows, an anonymized header sample, the ID column and the amount to reconcile. Please flag any differences in currency or row meaning before ordering.

[View the service and packages](GIG.md)
