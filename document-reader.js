(function (global) {
  "use strict";

  var codeExtensions = ["r", "py", "ipynb", "m", "do", "sas", "sps", "sql", "js", "ts", "jl", "c", "cpp", "h", "java", "sh", "pl"];
  var textExtensions = ["txt", "md", "rd", "rmd", "log", "xml", "html", "yml", "yaml", "json", "description", "license"];

  function getExtension(name) {
    var match = String(name).toLowerCase().match(/\.([^.]+)$/);
    return match ? match[1] : "";
  }

  function normalize(value) {
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function parseNumber(value) {
    var text = String(value == null ? "" : value).trim().replace(/\s/g, "");
    if (!text) return null;
    if (text.indexOf(",") >= 0 && text.indexOf(".") >= 0) {
      text = text.lastIndexOf(",") > text.lastIndexOf(".")
        ? text.replace(/\./g, "").replace(",", ".")
        : text.replace(/,/g, "");
    } else if (text.indexOf(",") >= 0) {
      text = text.replace(",", ".");
    }
    text = text.replace(/%$/, "");
    var number = Number(text);
    return Number.isFinite(number) ? number : null;
  }

  function deriveMetrics(headers, cells) {
    var result = [];
    var normalizedHeaders = headers.map(normalize);
    var numeratorIndex = normalizedHeaders.findIndex(function (header) {
      return /(case|event|positive|success|numerator|incident.*count|count.*case)/.test(header);
    });
    var denominatorIndex = normalizedHeaders.findIndex(function (header) {
      return /(participant|subject|sample|denominator|chromosome|total|at.risk)/.test(header);
    });
    var percentIndex = normalizedHeaders.findIndex(function (header) {
      return /(percent|percentage|pct|frequency|proportion|rate)/.test(header);
    });

    if (numeratorIndex >= 0 && denominatorIndex >= 0 && denominatorIndex !== numeratorIndex) {
      var numeratorText = String(cells[numeratorIndex] || "");
      var fraction = numeratorText.match(/^\s*(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)\s*$/);
      var numerator = fraction ? parseNumber(fraction[1]) : parseNumber(numeratorText);
      var denominator = fraction ? parseNumber(fraction[2]) : parseNumber(cells[denominatorIndex]);
      if (numerator !== null && denominator !== null && denominator > 0) {
        var percentage = numerator / denominator * 100;
        var reported = percentIndex >= 0 ? parseNumber(cells[percentIndex]) : null;
        if (reported !== null && reported <= 1 && /frequency|proportion|rate/.test(normalizedHeaders[percentIndex])) {
          reported *= 100;
        }
        result.push({
          kind: "percentage",
          numerator: numerator,
          denominator: denominator,
          value: percentage,
          reported: reported,
          consistent: reported === null || Math.abs(percentage - reported) <= 0.51,
          formula: numerator + " / " + denominator + " × 100 = " + percentage.toFixed(2) + "%"
        });
      }
    }

    cells.forEach(function (cell) {
      var ratio = String(cell == null ? "" : cell).match(/^\s*(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)\s*$/);
      if (!ratio) return;
      var numerator = parseNumber(ratio[1]);
      var denominator = parseNumber(ratio[2]);
      if (numerator === null || denominator === null || denominator <= 0) return;
      var value = numerator / denominator * 100;
      if (!result.some(function (item) { return Math.abs(item.value - value) < 0.0001; })) {
        result.push({
          kind: "percentage",
          numerator: numerator,
          denominator: denominator,
          value: value,
          reported: null,
          consistent: true,
          formula: numerator + " / " + denominator + " × 100 = " + value.toFixed(2) + "%"
        });
      }
    });
    return result;
  }

  function makeSegment(text, location, headers, cells) {
    return {
      text: String(text || "").trim(),
      location: location,
      headers: headers || [],
      cells: cells || [],
      calculations: deriveMetrics(headers || [], cells || [])
    };
  }

  function finalizeDocument(file, extension, role, type, segments, extra) {
    var text = "";
    segments.forEach(function (segment) {
      segment.start = text.length;
      text += segment.text + "\n";
      segment.end = text.length;
    });
    return Object.assign({
      id: "",
      name: file.name,
      path: file.webkitRelativePath || file.name,
      extension: extension,
      role: role,
      type: type,
      size: file.size,
      text: text,
      segments: segments,
      status: text.trim() ? "loaded" : "not_verifiable",
      error: text.trim() ? "" : "No se pudo extraer texto seleccionable."
    }, extra || {});
  }

  function parseDelimited(text, delimiter) {
    var rows = [];
    var row = [];
    var cell = "";
    var quoted = false;
    var index = 0;
    for (; index < text.length && rows.length < 10001; index += 1) {
      var character = text[index];
      if (character === '"') {
        if (quoted && text[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else {
          quoted = !quoted;
        }
      } else if (character === delimiter && !quoted) {
        row.push(cell);
        cell = "";
      } else if ((character === "\n" || character === "\r") && !quoted) {
        if (character === "\r" && text[index + 1] === "\n") index += 1;
        row.push(cell);
        if (row.some(function (value) { return String(value).trim(); })) rows.push(row);
        row = [];
        cell = "";
      } else {
        cell += character;
      }
    }
    if (index >= text.length) {
      row.push(cell);
      if (row.some(function (value) { return String(value).trim(); })) rows.push(row);
    }
    return { rows: rows, truncated: index < text.length };
  }

  function fromDelimited(file, extension, content) {
    content = content.replace(/^\uFEFF/, "");
    var delimiter = extension === "tsv" ? "\t" : (content.split(/\r?\n/)[0].split(";").length > content.split(/\r?\n/)[0].split(",").length ? ";" : ",");
    var parsed = parseDelimited(content, delimiter);
    var rows = parsed.rows;
    if (!rows.length) return finalizeDocument(file, extension, "data", "table", [], {});
    var headers = rows[0].map(function (value, index) { return String(value).trim() || "Columna " + (index + 1); });
    var segments = rows.slice(1).map(function (cells, index) {
      var values = headers.map(function (header, column) { return header + ": " + String(cells[column] == null ? "" : cells[column]); });
      return makeSegment(values.join(" | "), "Fila " + (index + 2), headers, cells);
    }).filter(function (segment) { return segment.text; });
    return finalizeDocument(file, extension, "data", "table", segments, {
      headers: headers,
      rowCount: segments.length,
      rowsTruncated: parsed.truncated
    });
  }

  async function readPdf(file, extension) {
    if (!global.pdfjsLib) throw new Error("PDF.js no está disponible; conecta el navegador a internet o pega el texto.");
    global.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    var pdf = await global.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
    var segments = [];
    var pageLimit = Math.min(pdf.numPages, 80);
    for (var pageNumber = 1; pageNumber <= pageLimit; pageNumber += 1) {
      var page = await pdf.getPage(pageNumber);
      var content = await page.getTextContent();
      var pageText = content.items.map(function (item) { return item.str || ""; }).join(" ");
      if (pageText.trim()) segments.push(makeSegment(pageText, "Página " + pageNumber));
    }
    var document = finalizeDocument(file, extension, "article", "pdf", segments, {
      pages: pdf.numPages,
      truncated: pdf.numPages > pageLimit
    });
    if (document.status === "not_verifiable") document.error = "No se extrajo texto. Puede ser un PDF escaneado que requiere OCR.";
    return document;
  }

  async function readDocx(file, extension) {
    if (!global.mammoth) throw new Error("El lector DOCX no está disponible; conecta el navegador a internet.");
    var result = await global.mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    var paragraphs = result.value.split(/\n{1,}/).map(function (value) { return value.trim(); }).filter(Boolean);
    var segments = paragraphs.slice(0, 30000).map(function (value, index) { return makeSegment(value, "Párrafo " + (index + 1)); });
    return finalizeDocument(file, extension, "article", "docx", segments, {
      warnings: result.messages || [],
      segmentsTruncated: paragraphs.length > segments.length
    });
  }

  async function readWorkbook(file, extension) {
    if (!global.XLSX) throw new Error("El lector de hojas de cálculo no está disponible; conecta el navegador a internet.");
    var workbook = global.XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true });
    var segments = [];
    var rowCount = 0;
    var rowsTruncated = false;
    workbook.SheetNames.forEach(function (sheetName) {
      var rows = global.XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1, defval: "", raw: false });
      if (!rows.length) return;
      var headers = rows[0].map(function (value, index) { return String(value).trim() || "Columna " + (index + 1); });
      if (rows.length > 10001) rowsTruncated = true;
      rows.slice(1, 10001).forEach(function (cells, index) {
        var values = headers.map(function (header, column) { return header + ": " + String(cells[column] == null ? "" : cells[column]); });
        var segment = makeSegment(values.join(" | "), "Hoja " + sheetName + " · fila " + (index + 2), headers, cells);
        if (segment.text) {
          segments.push(segment);
          rowCount += 1;
        }
      });
    });
    return finalizeDocument(file, extension, "data", "workbook", segments, {
      sheets: workbook.SheetNames,
      rowCount: rowCount,
      rowsTruncated: rowsTruncated
    });
  }

  async function readFile(file) {
    var extension = getExtension(file.name);
    if (file.size > 20 * 1024 * 1024) {
      return finalizeDocument(file, extension, "unknown", "unsupported", [], {
        status: "not_verifiable",
        error: "Supera el límite de análisis local de 20 MB."
      });
    }
    if (extension === "pdf") return readPdf(file, extension);
    if (extension === "docx") return readDocx(file, extension);
    if (["csv", "tsv"].indexOf(extension) >= 0) {
      return fromDelimited(file, extension, await file.text());
    }
    if (["xlsx", "xls"].indexOf(extension) >= 0) return readWorkbook(file, extension);

    if (codeExtensions.indexOf(extension) >= 0) {
      var code = await file.text();
      var codeLines = code.split(/\r?\n/);
      var codeSegments = codeLines.slice(0, 30000).map(function (line, index) { return makeSegment(line, "Línea " + (index + 1)); }).filter(function (segment) { return segment.text; });
      return finalizeDocument(file, extension, "code", "code", codeSegments, {
        lineCount: Math.min(codeLines.length, 30000),
        segmentsTruncated: codeLines.length > 30000,
        execution: "not_run"
      });
    }
    if (textExtensions.indexOf(extension) >= 0) {
      var content = await file.text();
      if (extension === "json") {
        try {
          content = JSON.stringify(JSON.parse(content), null, 2);
        } catch (error) {
          return finalizeDocument(file, extension, "data", "text", [], {
            status: "not_verifiable",
            error: "El archivo JSON no tiene una estructura válida."
          });
        }
      }
      var lines = content.split(/\r?\n/);
      var segments = lines.slice(0, 30000).map(function (line, index) { return makeSegment(line, "Línea " + (index + 1)); }).filter(function (segment) { return segment.text; });
      var isMetadata = /^(readme|license|description)(\.|$)/i.test(file.name);
      return finalizeDocument(file, extension, isMetadata ? "notes" : "article", "text", segments, {
        segmentsTruncated: lines.length > 30000
      });
    }
    return finalizeDocument(file, extension, "unknown", "unsupported", [], {
      status: "not_verifiable",
      error: "Formato no compatible. Se conserva el nombre, pero no se interpreta ni ejecuta."
    });
  }

  global.SEA_DOCUMENT_READER = {
    read: readFile
  };
}(window));
