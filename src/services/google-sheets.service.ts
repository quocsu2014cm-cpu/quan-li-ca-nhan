import { google } from "googleapis";
import { SHEET_SCHEMAS } from "@/constants/sheets";

export function getSheetsClient(accessToken: string) {
  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({ access_token: accessToken });
  return google.sheets({ version: "v4", auth: oauth2Client });
}

export async function setupDatabase(accessToken: string) {
  const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;
  if (!spreadsheetId) {
    throw new Error("Chưa cấu hình GOOGLE_SPREADSHEET_ID trong .env.local");
  }

  const sheets = getSheetsClient(accessToken);
  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  const existingTitles = new Set(
    meta.data.sheets?.map((s) => s.properties?.title || "") || []
  );

  const sheetNames = Object.keys(SHEET_SCHEMAS);
  const missingSheets = sheetNames.filter((name) => !existingTitles.has(name));

  // 1. Tạo các sheet còn thiếu bằng batchUpdate
  if (missingSheets.length > 0) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: missingSheets.map((title) => ({
          addSheet: { properties: { title } },
        })),
      },
    });
  }

  // 2. Ghi header cho các sheet vừa tạo
  const dataToWrite = missingSheets.map((title) => ({
    range: `${title}!A1`,
    values: [SHEET_SCHEMAS[title]],
  }));

  if (dataToWrite.length > 0) {
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId,
      requestBody: {
        valueInputOption: "RAW",
        data: dataToWrite,
      },
    });
  }

  return {
    success: true,
    totalSheets: sheetNames.length,
    created: missingSheets,
    alreadyExisted: sheetNames.filter((n) => existingTitles.has(n)),
  };
}
// Đọc toàn bộ dòng của 1 sheet và chuyển thành mảng object theo Header
export async function readSheetRows<T = Record<string, string>>(
  accessToken: string,
  sheetName: string
): Promise<T[]> {
  const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;
  if (!spreadsheetId) throw new Error("Thiếu GOOGLE_SPREADSHEET_ID");

  const sheets = getSheetsClient(accessToken);
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${sheetName}!A:Z`,
  });

  const rows = res.data.values || [];
  if (rows.length <= 1) return [];

  const headers = rows[0] as string[];
  return rows.slice(1).map((row) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = row[idx] ?? "";
    });
    return obj as T;
  });
}

// Thêm 1 dòng mới vào cuối sheet
export async function appendSheetRow(
  accessToken: string,
  sheetName: string,
  record: Record<string, string>
) {
  const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;
  if (!spreadsheetId) throw new Error("Thiếu GOOGLE_SPREADSHEET_ID");

  const headers = SHEET_SCHEMAS[sheetName];
  if (!headers) throw new Error(`Không tìm thấy schema cho sheet: ${sheetName}`);

  const rowValues = headers.map((h) => record[h] ?? "");
  const sheets = getSheetsClient(accessToken);

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${sheetName}!A1`,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [rowValues],
    },
  });

  return record;
}

// Cập nhật 1 dòng theo ID (cột A - vị trí index 0)
export async function updateSheetRowById(
  accessToken: string,
  sheetName: string,
  idColumn: string,
  idValue: string,
  updates: Record<string, string>
) {
  const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID;
  if (!spreadsheetId) throw new Error("Thiếu GOOGLE_SPREADSHEET_ID");

  const headers = SHEET_SCHEMAS[sheetName];
  if (!headers) throw new Error(`Không tìm thấy schema cho sheet: ${sheetName}`);

  const sheets = getSheetsClient(accessToken);
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${sheetName}!A:Z`,
  });

  const rows = res.data.values || [];
  if (rows.length <= 1) return null;

  const idIdx = headers.indexOf(idColumn);
  const rowIndex = rows.findIndex((r, idx) => idx > 0 && r[idIdx] === idValue);
  if (rowIndex === -1) return null;

  const currentRow = rows[rowIndex];
  const updatedRow = headers.map((h, idx) =>
    updates[h] !== undefined ? updates[h] : currentRow[idx] ?? ""
  );

  // Số dòng trên Google Sheets bắt đầu từ 1
  const sheetRowNumber = rowIndex + 1;
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${sheetName}!A${sheetRowNumber}`,
    valueInputOption: "USER_ENTERED",
    requestBody: {
      values: [updatedRow],
    },
  });

  return updatedRow;
}