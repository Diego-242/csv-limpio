"""Reproducible order consolidation demo. Run with pandas and xlsxwriter."""
from io import StringIO
from pathlib import Path

import pandas as pd

# The two exports overlap. Keep the original rows for review.
samples = {
    "shop.csv": """order_id,item,quantity,total_usd
A101,Desk lamp,1,24
A102,Notebook,2,12
A103,Notebook,2,12
""",
    "market.csv": """order_id,item,quantity,total_usd
A102,Notebook,2,12
A104,"Cable, USB",1,8
A105,Desk lamp,1,24
""",
}

def build():
    frames = []
    checks = []
    for source, raw in samples.items():
        table = pd.read_csv(StringIO(raw), dtype={"order_id": str})
        checks.append([source, len(table), table.total_usd.sum()])
        frames.append(table.assign(source=source))
    orders = pd.concat(frames, ignore_index=True)
    orders["review"] = orders.order_id.duplicated(keep=False).map(
        {True: "Check repeated ID", False: ""}
    )
    audit = pd.DataFrame(checks, columns=["source", "input_rows", "input_usd"])
    by_source = orders.groupby("source").total_usd
    audit["output_rows"] = audit.source.map(by_source.size())
    audit["output_usd"] = audit.source.map(by_source.sum())
    audit["difference_usd"] = audit.output_usd - audit.input_usd
    assert audit.input_rows.equals(audit.output_rows)
    assert audit.difference_usd.eq(0).all()
    assert len(orders) == 6 and orders.total_usd.sum() == 92
    review = orders[orders.review != ""]
    assert review.order_id.tolist() == ["A102", "A102"]
    with pd.ExcelWriter(Path("orders-demo.xlsx"), engine="xlsxwriter") as writer:
        for name, data in [("Checks", audit), ("Orders", orders), ("Review", review)]:
            data.to_excel(writer, sheet_name=name, index=False)
            sheet = writer.sheets[name]
            sheet.freeze_panes(1, 1)
            sheet.set_column(0, len(data.columns) - 1, 21)
            sheet.add_table(0, 0, len(data), len(data.columns)-1, {
                "columns": [{"header": col} for col in data],
                "style": "Table Style Medium 4",
            })

if __name__ == "__main__":
    build()
