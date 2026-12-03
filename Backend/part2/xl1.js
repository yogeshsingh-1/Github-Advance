import XLSX from "xlsx";
import fs from "fs";

const workbook = XLSX.readFile("./self-invoice.xlsx");
for (const sheets of workbook.SheetNames) {
  //   console.log(sheets);
  //   console.log(workbook.Sheets[sheets]);
  const sheet = workbook.Sheets[sheets];
  const jsonData = XLSX.utils.sheet_to_json(sheet);
  //   fileName = fileName + a++ + ".json";
  for (let json of jsonData) {
    json.DocumentId = "document";
  }
  fs.writeFileSync("data.json", JSON.stringify(jsonData));
}
