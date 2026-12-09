(function () {
  "use strict";

  var papers = [];
  var latestClaims = [];
  var latestComparisons = [];
  var latestFileDiscrepancies = 0;
  var uploadedDocuments = [];
  var expandedClaims = {};
  var activeFilter = "all";
  var toastTimer;
  var storageWarningShown = false;
  var STORAGE_KEY = "scientific-evidence-auditor-reviews-v1";
  var LEGACY_STORAGE_KEY = "prisma-scientific-audit-reviews-v1";

  var elements = {
    paperNav: document.getElementById("paper-nav"),
    studyGrid: document.getElementById("study-grid"),
    libraryList: document.getElementById("library-list"),
    librarySearch: document.getElementById("library-search"),
    articleText: document.getElementById("article-text"),
    charCount: document.getElementById("char-count"),
    fileInput: document.getElementById("file-input"),
    folderInput: document.getElementById("folder-input"),
    fileList: document.getElementById("file-list"),
    analyzeButton: document.getElementById("analyze-button"),
    formError: document.getElementById("form-error"),
    resultsPanel: document.getElementById("results-panel"),
    claimList: document.getElementById("claim-list"),
    toast: document.getElementById("toast")
  };

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  function punctuate(value) {
    var text = String(value || "").trim();
    return /[.!?]$/.test(text) ? text : text + ".";
  }

  function safeExternalUrl(value) {
    try {
      var url = new URL(value);
      return url.protocol === "https:" ? url.href : "#";
    } catch (error) {
      return "#";
    }
  }

  function localFileUrl(path) {
    return "./" + String(path || "").split("/").map(encodeURIComponent).join("/");
  }

  function getReviews() {
    try {
      var stored = localStorage.getItem(STORAGE_KEY);
      if (stored === null) {
        stored = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (stored !== null) localStorage.setItem(STORAGE_KEY, stored);
      }
      var value = JSON.parse(stored || "{}");
      return value && typeof value === "object" ? value : {};
    } catch (error) {
      console.error("No se pudieron leer las revisiones locales:", error);
      if (!storageWarningShown) {
        storageWarningShown = true;
        showToast("El navegador no permitió leer las revisiones guardadas.");
      }
      return {};
    }
  }

  function saveReview(claimId, status) {
    try {
      var reviews = getReviews();
      reviews[claimId] = { status: status, updatedAt: new Date().toISOString() };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
      updateReviewCount();
      return true;
    } catch (error) {
      console.error("No se pudo guardar la revisión local:", error);
      showToast("No se pudo guardar la revisión en este navegador.");
      return false;
    }
  }

  function updateReviewCount() {
    var count = Object.keys(getReviews()).length;
    document.getElementById("review-count").textContent = String(count);
  }

  function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { elements.toast.classList.remove("visible"); }, 2600);
  }

  function allChecks() {
    return papers.reduce(function (all, paper) {
      return all.concat(paper.checks.map(function (check) {
        return Object.assign({ paper: paper }, check);
      }));
    }, []);
  }

  function updateCharacterCount() {
    elements.charCount.textContent = elements.articleText.value.length.toLocaleString("es-ES") + " caracteres";
  }

  function renderFileList() {
    if (!uploadedDocuments.length) {
      elements.fileList.innerHTML = "";
      return;
    }
    var fileRows = uploadedDocuments.slice(0, 100).map(function (item) {
      var typeLabels = { pdf: "PDF", docx: "DOCX", table: "TABLA", workbook: "XLSX", code: "CÓDIGO", text: "TEXTO", unsupported: "N/V" };
      var detail = item.status === "not_verifiable"
        ? item.error
        : item.role + " · " + (item.rowCount ? item.rowCount + " filas" : item.pages ? item.pages + " páginas" : item.lineCount ? item.lineCount + " líneas" : item.text.length.toLocaleString("es-ES") + " caracteres");
      if (item.truncated) detail += " · solo se leyeron 80 páginas";
      if (item.rowsTruncated || item.segmentsTruncated) detail += " · extracción limitada";
      return '<div class="file-list-item ' + (item.status === "not_verifiable" ? "file-unverifiable" : "") + '"><span class="file-type-icon">' + (typeLabels[item.type] || "ARCH") + '</span><span class="file-list-name"><b title="' + escapeHtml(item.path) + '">' + escapeHtml(item.path) + '</b><small>' + escapeHtml(detail) + '</small></span><button class="remove-file-button" type="button" data-remove-file="' + escapeHtml(item.id) + '" aria-label="Quitar ' + escapeHtml(item.name) + '" title="Quitar archivo">×</button></div>';
    }).join("");
    elements.fileList.innerHTML = '<div class="file-list-heading">' + uploadedDocuments.length + (uploadedDocuments.length === 1 ? " archivo cargado" : " archivos cargados") + ' · los formatos no compatibles quedan como no verificables</div>' +
      fileRows + (uploadedDocuments.length > 100 ? '<div class="file-list-heading">Se muestran los primeros 100 archivos.</div>' : "");
  }

  function renderNavigation() {
    elements.paperNav.innerHTML = papers.map(function (paper) {
      return '<button type="button" data-study="' + escapeHtml(paper.id) + '"><span class="paper-index">' + escapeHtml(paper.index) + '</span><span class="paper-name">' + escapeHtml(paper.topic) + '</span></button>';
    }).join("");
  }

  function renderOverview() {
    var evidenceCount = allChecks().length;
    document.getElementById("study-count").textContent = String(papers.length).padStart(2, "0");
    document.getElementById("evidence-count").textContent = String(evidenceCount).padStart(2, "0");
    updateReviewCount();
    elements.studyGrid.innerHTML = papers.map(function (paper) {
      var sourceCount = paper.sources.length;
      return '<article class="study-card" tabindex="0" role="button" data-study="' + escapeHtml(paper.id) + '">' +
        '<div class="study-top"><span class="study-number">ESTUDIO ' + escapeHtml(paper.index) + '</span><span class="study-topic">' + escapeHtml(paper.topic) + '</span></div>' +
        '<h3>' + escapeHtml(paper.title) + '</h3><div class="study-meta">' + escapeHtml(paper.authors) + ' · ' + escapeHtml(paper.year) + '</div>' +
        '<div class="study-card-bottom"><span class="source-pill"><i></i>' + sourceCount + ' fuentes · ' + paper.checks.length + ' extractos cotejables</span><span class="study-arrow">↗</span></div></article>';
    }).join("");
  }

  function renderLibrary() {
    var query = normalize(elements.librarySearch.value.trim());
    var matches = papers.filter(function (paper) {
      var searchable = normalize([paper.title, paper.authors, paper.topic, paper.doi, paper.journal].join(" "));
      return searchable.indexOf(query) !== -1;
    });
    document.getElementById("library-results-count").textContent = matches.length + (matches.length === 1 ? " estudio" : " estudios");
    if (!matches.length) {
      elements.libraryList.innerHTML = '<div class="empty-state">No se encontraron estudios con esa búsqueda.</div>';
      return;
    }
    elements.libraryList.innerHTML = matches.map(function (paper) {
      return '<article class="library-card" data-library-card="' + escapeHtml(paper.id) + '">' +
        '<div class="library-card-main" role="button" tabindex="0" aria-expanded="false">' +
        '<div><span class="study-number">ESTUDIO ' + escapeHtml(paper.index) + ' · ' + escapeHtml(paper.topic) + '</span>' +
        '<h3>' + escapeHtml(paper.title) + '</h3><div class="study-meta">' + escapeHtml(paper.authors) + ' · ' + escapeHtml(paper.journal) + ' · ' + escapeHtml(paper.year) + ' · DOI: ' + escapeHtml(paper.doi) + '</div></div>' +
        '<span class="library-expand">＋</span></div>' +
        '<div class="library-card-detail">' + paper.checks.map(evidenceRow).join("") +
        '<div class="detail-section-title">FUENTES DISPONIBLES</div>' + paper.sources.map(sourceRow).join("") +
        '<p class="library-summary">' + escapeHtml(paper.summary) + '</p></div></article>';
    }).join("");
  }

  function evidenceRow(check) {
    return '<div class="evidence-row"><div><h4>' + escapeHtml(check.title) + '</h4><p>' + escapeHtml(check.value) + ' · ' + escapeHtml(check.context) + '</p></div>' +
      '<a class="source-link" href="' + escapeHtml(safeExternalUrl(check.sourceUrl)) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(check.locator) + ' ↗</a></div>';
  }

  function sourceRow(source) {
    return '<div class="evidence-row"><div><h4>' + escapeHtml(source.label) + '</h4><p>' + escapeHtml(source.description) + '</p><p><span class="source-file">' + escapeHtml(source.file) + '</span></p></div>' +
      '<div class="source-actions"><a class="source-link" href="' + escapeHtml(localFileUrl(source.file)) + '" target="_blank" rel="noopener">Archivo local ↗</a><a class="source-link" href="' + escapeHtml(safeExternalUrl(source.url)) + '" target="_blank" rel="noopener noreferrer">Fuente web ↗</a></div></div>';
  }

  function showView(name) {
    var view = document.getElementById(name + "-view");
    if (!view) return;
    document.querySelectorAll(".view").forEach(function (item) { item.classList.remove("active"); });
    view.classList.add("active");
    document.querySelectorAll(".nav-item").forEach(function (item) {
      item.classList.toggle("active", item.dataset.view === name);
    });
    var labels = { overview: "Resumen", analyze: "Analizar artículo", library: "Biblioteca", study: "Estudio" };
    document.getElementById("breadcrumb-current").textContent = labels[name] || "Resumen";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showStudy(studyId) {
    var paper = papers.find(function (item) { return item.id === studyId; });
    if (!paper) return;
    var detail = document.getElementById("study-detail");
    detail.innerHTML = '<div class="study-detail-header"><button class="back-button" data-go="overview">← Volver al resumen</button>' +
      '<div class="eyebrow"><span class="eyebrow-line"></span>ESTUDIO ' + escapeHtml(paper.index) + ' · ' + escapeHtml(paper.topic.toUpperCase()) + '</div>' +
      '<h1 class="detail-title">' + escapeHtml(paper.title) + '</h1><div class="detail-meta">' + escapeHtml(paper.authors) + ' · ' + escapeHtml(paper.journal) + ' · ' + escapeHtml(paper.year) + ' · DOI: ' + escapeHtml(paper.doi) + '</div>' +
      '<p class="detail-description">' + escapeHtml(paper.summary) + '</p><button class="primary-button detail-analyze" data-go="analyze">Analizar un fragmento ↗</button></div>' +
      '<div class="detail-layout"><div><section class="detail-section"><h2>Extractos de evidencia disponibles <span class="muted-count">(' + paper.checks.length + ')</span></h2>' +
      (paper.checks.length ? paper.checks.map(function (check) {
        return '<div class="detail-evidence"><div><b>' + escapeHtml(check.title) + '</b><p>' + escapeHtml(check.value) + '</p><p>' + escapeHtml(check.context) + '</p></div><a class="source-link" href="' + escapeHtml(safeExternalUrl(check.sourceUrl)) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(check.locator) + ' ↗</a></div>';
      }).join("") : '<p class="no-checks">No hay extractos estructurados para comparación automática. Consulta las fuentes suplementarias originales.</p>') +
      '</section><section class="detail-section"><h2>Fuentes de evidencia</h2>' + paper.sources.map(sourceRow).join("") + '</section></div>' +
      '<aside class="detail-aside"><h3>Registro de fuentes</h3>' + paper.sources.map(function (source) {
        return '<div class="detail-source"><b>' + escapeHtml(source.label) + '</b><p>' + escapeHtml(source.description) + '</p><span class="source-file">' + escapeHtml(source.file) + '</span></div>';
      }).join("") + '</aside></div>';
    showView("study");
  }

  function normalize(value) {
    return String(value || "").toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ε/g, "e");
  }

  function parseLocaleNumber(raw) {
    var value = raw.replace(/\s/g, "");
    if (value.indexOf(",") !== -1 && value.indexOf(".") !== -1) {
      if (value.lastIndexOf(",") > value.lastIndexOf(".")) {
        value = value.replace(/\./g, "").replace(",", ".");
      } else {
        value = value.replace(/,/g, "");
      }
    } else if (value.indexOf(",") !== -1) {
      var commaParts = value.split(",");
      value = commaParts.length === 2 && commaParts[1].length === 3 && commaParts[0] !== "0"
        ? commaParts.join("")
        : value.replace(",", ".");
    } else if (/^\d{1,3}\.\d{3}$/.test(value) && value.split(".")[0] !== "0") {
      value = value.replace(".", "");
    }
    var parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  function extractNumbers(sentence) {
    var pattern = /(?<![\p{L}\p{N}_])\d+(?:[.,]\d+)*(?:\s*%)?/gu;
    var results = [];
    var match;
    while ((match = pattern.exec(sentence)) !== null) {
      var token = match[0].replace(/\s*%$/, "");
      var value = parseLocaleNumber(token);
      if (value !== null) results.push({ value: value, percent: /%$/.test(match[0]) });
    }
    return results;
  }

  function sameNumber(observed, expected) {
    if (Math.abs(observed - expected) < 0.00051) return true;
    if (observed > 1 && expected <= 1 && Math.abs(observed / 100 - expected) < 0.00051) return true;
    if (observed <= 1 && expected > 1 && Math.abs(observed * 100 - expected) < 0.00051) return true;
    return false;
  }

  function findCatalogMatches(sentence, numbers) {
    var normalizedSentence = normalize(sentence);
    var candidates = allChecks().map(function (check) {
      var terms = check.terms || [];
      var hits = terms.filter(function (term) { return normalizedSentence.indexOf(normalize(term)) !== -1; });
      var anchors = check.anchors || [];
      var anchorHits = anchors.filter(function (term) { return normalizedSentence.indexOf(normalize(term)) !== -1; });
      if (!hits.length || !anchorHits.length) return null;
      var foundValues = (check.numbers || []).filter(function (expected) {
        return numbers.some(function (observed) { return sameNumber(observed.value, expected); });
      });
      var unmatchedNumbers = numbers.filter(function (observed) {
        return !(check.numbers || []).some(function (expected) { return sameNumber(observed.value, expected); });
      });
      var termSimilarity = hits.length / Math.max(terms.length, 1);
      var numberSimilarity = foundValues.length / Math.max((check.numbers || []).length, 1);
      return {
        check: check,
        score: hits.length + anchorHits.length,
        similarity: Math.round((termSimilarity * 0.6 + numberSimilarity * 0.4) * 100),
        matchedTerms: hits,
        foundValues: foundValues,
        unmatchedNumbers: unmatchedNumbers,
        verifiedCalculations: [],
        sourceKind: "catalog"
      };
    }).filter(Boolean);
    return candidates;
  }

  var ignoredTerms = Object.create(null);
  "about after antes article como con contra cuando cual cuales como cuanto datos desde donde durante entre esta este estos estas fueron hace hasta hay han hacia he hemos las les los para pero por que quien quienes sobre sus una uno unos unas del las the and for from into that this these those with were was have has our their after than also using based study studies result results in at by as an is are of on to per via be been being".split(" ").forEach(function (term) {
    ignoredTerms[term] = true;
  });

  function termsFrom(text) {
    var tokens = normalize(text).match(/[a-z0-9\u03b1-\u03c9]{2,}/g) || [];
    return tokens.filter(function (token) { return /[a-z\u03b1-\u03c9]/.test(token); });
  }

  function meaningfulTerms(text) {
    return termsFrom(text).filter(function (term, index, list) {
      return !ignoredTerms[term] && list.indexOf(term) === index;
    });
  }

  function prepareEvidenceIndex(sourceDocuments) {
    sourceDocuments.forEach(function (source) {
      if (source.evidenceSegments) return;
      source.evidenceSegments = (source.segments || []).map(function (segment) {
        var termIndex = Object.create(null);
        termsFrom(segment.text).forEach(function (term) { termIndex[term] = true; });
        return {
          segment: segment,
          termIndex: termIndex,
          rawValues: extractNumbers(segment.text).map(function (item) { return item.value; })
        };
      });
    });
  }

  function makeLocalMatches(sentence, numbers, claimDocument, sourceDocuments) {
    var claimTerms = meaningfulTerms(sentence);
    var candidates = [];
    sourceDocuments.forEach(function (source) {
      if (source.id === claimDocument.id || source.status === "not_verifiable" || source.role === "notes" || source.role === "unknown") return;
      (source.evidenceSegments || []).forEach(function (indexedSegment, index) {
        var segment = indexedSegment.segment;
        var segmentTermSet = indexedSegment.termIndex;
        var hits = claimTerms.filter(function (term, termIndex) {
          return claimTerms.indexOf(term) === termIndex && segmentTermSet[term];
        });
        var rawValues = indexedSegment.rawValues;
        var foundValues = [];
        numbers.forEach(function (observed) {
          if (rawValues.some(function (value) { return sameNumber(observed.value, value); }) && !foundValues.some(function (value) { return sameNumber(observed.value, value); })) {
            foundValues.push(observed.value);
          }
        });
        var calculations = (segment.calculations || []).filter(function (calculation) {
          return numbers.some(function (observed) {
            return observed.percent
              ? Math.abs(observed.value - calculation.value) <= 0.51
              : sameNumber(observed.value, calculation.value) || sameNumber(observed.value, calculation.value / 100);
          });
        });
        var dataRole = source.role === "data";
        if (hits.length < 2 && !(hits.length >= 1 && foundValues.length) && !calculations.length) return;
        var location = segment.location || "Ubicación no disponible";
        var title = source.role === "code" ? "Código inspeccionado · " + source.name : dataRole ? "Datos · " + source.name : "Documento · " + source.name;
        var check = {
          id: "local-" + source.id + "-" + index,
          title: title,
          value: segment.text,
          context: (source.role === "code" ? "Coincidencia textual en código; no se ejecutó." : "Fragmento localizado en archivo cargado.") +
            (calculations.length ? " Cálculo derivado: " + calculations.map(function (item) { return item.formula; }).join("; ") + "." : ""),
          locator: location,
          sourceLabel: source.path || source.name,
          sourceUrl: "#",
          sourceFile: "",
          paper: null,
          numbers: rawValues
        };
        var termSimilarity = hits.length / Math.max(claimTerms.length, 1);
        var numberSimilarity = foundValues.length / Math.max(numbers.length, 1);
        var candidate = {
          check: check,
          score: hits.length * 2 + foundValues.length * 3 + calculations.length * 5,
          similarity: Math.min(100, Math.round((termSimilarity * 0.55 + numberSimilarity * 0.45) * 100)),
          matchedTerms: hits,
          foundValues: foundValues,
          unmatchedNumbers: numbers.filter(function (observed) {
            return !rawValues.some(function (value) { return sameNumber(observed.value, value); }) &&
              !calculations.some(function (calculation) {
                return observed.percent ? Math.abs(observed.value - calculation.value) <= 0.51 : sameNumber(observed.value, calculation.value);
              });
          }),
          verifiedCalculations: calculations,
          sourceKind: dataRole ? "local-data" : source.role === "code" ? "local-code" : "local-document",
          calculationInconsistent: (segment.calculations || []).some(function (calculation) {
            return calculation.consistent === false && numbers.some(function (observed) {
              return sameNumber(observed.value, calculation.value) ||
                (calculation.reported !== null && calculation.reported !== undefined && sameNumber(observed.value, calculation.reported));
            });
          })
        };
        if (calculations.length) {
          calculations.forEach(function (calculation) {
            if (!candidate.foundValues.some(function (value) { return sameNumber(value, calculation.value); })) candidate.foundValues.push(calculation.value);
          });
        }
        candidates.push(candidate);
      });
    });
    return candidates;
  }

  function findEvidenceMatches(sentence, numbers, claimDocument, sourceDocuments) {
    var candidates = findCatalogMatches(sentence, numbers).concat(makeLocalMatches(sentence, numbers, claimDocument, sourceDocuments));
    candidates.sort(function (left, right) {
      return right.verifiedCalculations.length - left.verifiedCalculations.length ||
        right.foundValues.length - left.foundValues.length ||
        right.score - left.score;
    });
    return candidates.slice(0, 5);
  }

  function classifyClaim(sentence) {
    if (/\b(hypothesis|hypothesize|hypothesise|hipotesis|hipotetizamos)\b/i.test(normalize(sentence))) return "Hipótesis";
    if (/\b(table|tabla|figure|figura|supplement|suplemento)\b/i.test(normalize(sentence))) return "Referencia a tabla/figura";
    if (/\b(p\s*[=<]|confidence interval|intervalo de confianza|standard deviation|desviacion estandar|significant|significativo|regression|regresion|odds ratio|hazard ratio)\b/i.test(normalize(sentence))) return "Resultado estadístico";
    return "Resultado";
  }

  function claimStatus(matches, numbers, sourceDocuments) {
    if (!matches.length) {
      var searchedSources = sourceDocuments.some(function (item) {
        return ["data", "code", "article"].indexOf(item.role) !== -1 && item.status !== "not_verifiable";
      });
      return searchedSources ? "no_evidence" : "not_verifiable";
    }
    var best = matches[0];
    if (best.calculationInconsistent) return "inconsistent";
    if (best.sourceKind === "local-data" && best.verifiedCalculations.length) {
      return best.unmatchedNumbers.length === 0 ? "verified" : "inconsistent";
    }
    if (best.sourceKind === "local-data" && numbers.length && best.matchedTerms.length >= 2 &&
      best.check.numbers.length >= 2 && best.foundValues.length === 0) return "inconsistent";
    if (best.foundValues.length > 0 && best.unmatchedNumbers.length > 0 && best.matchedTerms.length >= 2) return "inconsistent";
    return "match";
  }

  function locateSegment(document, position) {
    var segment = (document.segments || []).find(function (item) {
      return typeof item.start === "number" && position >= item.start && position <= item.end;
    });
    return segment ? segment.location || "Ubicación no disponible" : "Ubicación no disponible";
  }

  function makeFinding(sentence, type, numbers, matches, document, textLength, sourceDocuments, claimLocation) {
    var match = matches[0] || null;
    return {
      id: "finding-" + document.id + "-" + hashText(type + "\n" + sentence),
      sentence: sentence,
      type: type,
      status: claimStatus(matches, numbers, sourceDocuments.filter(function (item) { return item.id !== document.id; })),
      match: match,
      matches: matches,
      paper: match && match.check.paper ? match.check.paper : null,
      numbers: numbers,
      documentId: document.id,
      documentName: document.name,
      documentPath: document.path || document.name,
      claimLocation: claimLocation || "Ubicación no disponible",
      documentSize: document.size,
      documentLength: textLength
    };
  }

  function extractReferences(text) {
    var references = [];
    var pattern = /\b10\.\d{4,9}\/[-._;()/:A-Z0-9]+/gi;
    var match;
    while ((match = pattern.exec(text)) !== null) {
      var doi = match[0].replace(/[.,;:]+$/, "");
      if (!references.some(function (item) { return normalize(item) === normalize(doi); })) references.push(doi);
    }
    return references.slice(0, 30);
  }

  function analyzeText(text, claimDocument, sourceDocuments) {
    if (!claimDocument || claimDocument.role === "data" || claimDocument.role === "code" || claimDocument.role === "notes" || claimDocument.status === "not_verifiable") return [];
    var sentences = text.split(/(?<=[.!?;])\s+|\n+/).map(function (sentence) { return sentence.trim(); }).filter(Boolean).slice(0, 12000);
    var findings = [];
    var searchFrom = 0;
    sentences.some(function (sentence) {
      if (findings.length >= 60 || sentence.length < 30) return findings.length >= 60;
      var sentencePosition = text.indexOf(sentence, searchFrom);
      if (sentencePosition < 0) sentencePosition = text.indexOf(sentence);
      if (sentencePosition >= 0) searchFrom = sentencePosition + sentence.length;
      var numbers = extractNumbers(sentence.replace(/\b10\.\d{4,9}\/[-._;()/:A-Z0-9]+/gi, ""));
      var normalized = normalize(sentence);
      var claimPattern = /\b(hypothesis|hypothesize|hypothesise|hipotesis|we found|results show|results suggest|resultados muestran|encontramos|concluimos)\b/;
      if (!numbers.length && !claimPattern.test(normalized)) return false;
      var matches = findEvidenceMatches(sentence, numbers, claimDocument, sourceDocuments);
      findings.push(makeFinding(sentence, classifyClaim(sentence), numbers, matches, claimDocument, text.length, sourceDocuments, locateSegment(claimDocument, sentencePosition)));
      return findings.length >= 60;
    });
    extractReferences(text).forEach(function (doi) {
      var catalogPaper = papers.find(function (paper) { return normalize(paper.doi) === normalize(doi); });
      var foundInFile = sourceDocuments.find(function (item) {
        return item.id !== claimDocument.id && normalize(item.text).indexOf(normalize(doi)) !== -1;
      });
      var matches = [];
      if (catalogPaper) {
        matches.push({
          check: {
            id: "reference-" + catalogPaper.id,
            title: "Referencia DOI localizada en la biblioteca",
            value: catalogPaper.title + " · " + catalogPaper.authors + " · " + catalogPaper.year,
            context: "Coincidencia exacta con el DOI del catálogo local; la existencia y pertinencia deben comprobarse en la publicación.",
            locator: "DOI " + doi,
            sourceLabel: catalogPaper.authors,
            sourceUrl: "https://doi.org/" + encodeURI(doi),
            sourceFile: "",
            paper: catalogPaper
          },
          score: 10,
          similarity: 100,
          matchedTerms: ["DOI"],
          foundValues: [],
          unmatchedNumbers: [],
          verifiedCalculations: [],
          sourceKind: "catalog"
        });
      } else if (foundInFile) {
        matches.push({
          check: {
            id: "reference-file-" + foundInFile.id,
            title: "Referencia DOI localizada en otro archivo",
            value: doi,
            context: "La cadena DOI aparece en el archivo cargado. No se consultaron servicios externos para validar la referencia.",
            locator: foundInFile.path,
            sourceLabel: foundInFile.path || foundInFile.name,
            sourceUrl: "#",
            sourceFile: ""
          },
          score: 8,
          similarity: 100,
          matchedTerms: ["DOI"],
          foundValues: [],
          unmatchedNumbers: [],
          verifiedCalculations: [],
          sourceKind: "local-document"
        });
      }
      var reference = "DOI " + doi;
      findings.push(makeFinding(reference, "Referencia", [], matches, claimDocument, text.length, sourceDocuments, locateSegment(claimDocument, text.indexOf(doi))));
    });
    return findings;
  }

  function hashText(value) {
    var hash = 0;
    for (var index = 0; index < value.length; index += 1) {
      hash = ((hash << 5) - hash + value.charCodeAt(index)) | 0;
    }
    return Math.abs(hash).toString(36);
  }

  function statusLabel(status) {
    var labels = {
      verified: "Verificado",
      match: "Coincidencia",
      inconsistent: "Inconsistencia",
      no_evidence: "Sin evidencia",
      not_verifiable: "No verificable"
    };
    return labels[status] || "No verificable";
  }

  function renderClaims() {
    var reviews = getReviews();
    var counts = {
      all: latestClaims.length,
      verified: 0,
      match: 0,
      inconsistent: 0,
      no_evidence: 0,
      not_verifiable: 0,
      documents: new Set(latestClaims.map(function (claim) { return claim.documentId; })).size
    };
    latestClaims.forEach(function (claim) { counts[claim.status] += 1; });
    document.getElementById("filter-all-count").textContent = counts.all;
    document.getElementById("filter-verified-count").textContent = counts.verified;
    document.getElementById("filter-match-count").textContent = counts.match;
    document.getElementById("filter-inconsistent-count").textContent = counts.inconsistent;
    document.getElementById("filter-no-evidence-count").textContent = counts.no_evidence;
    document.getElementById("filter-not-verifiable-count").textContent = counts.not_verifiable;
    counts.fileDiscrepancies = renderDocumentComparison(counts.documents);
    latestFileDiscrepancies = counts.fileDiscrepancies;
    renderAnalysisSummary(counts);
    var claims = latestClaims.filter(function (claim) {
      if (activeFilter === "all") return true;
      return claim.status === activeFilter;
    });
    document.getElementById("results-summary").textContent = counts.documents + (counts.documents === 1 ? " documento con afirmaciones" : " documentos con afirmaciones") + " · " + counts.all + (counts.all === 1 ? " hallazgo." : " hallazgos.") + " · cotejo local, no dictamen científico.";
    if (!claims.length) {
      elements.claimList.innerHTML = '<div class="empty-state">No se identificaron afirmaciones revisables en esta selección. Añade el texto del artículo o un documento PDF/DOCX con texto extraíble; los datos y el código se usan como fuentes de evidencia.</div>';
      return;
    }
    elements.claimList.innerHTML = claims.map(function (claim) {
      var evidence = claim.match
        ? '<div class="evidence-match"><b>' + escapeHtml(claim.match.check.sourceLabel) + ' · ' + escapeHtml(claim.match.check.locator) + (claim.paper ? ' · ' + escapeHtml(claim.paper.title) : "") + '</b><p>' +
          escapeHtml(punctuate(claim.match.check.value)) + ' ' + escapeHtml(claim.match.check.context) + '</p>' +
          (claim.match.check.sourceUrl && claim.match.check.sourceUrl !== "#" ? '<div class="claim-source-links"><a class="source-link" href="' + escapeHtml(safeExternalUrl(claim.match.check.sourceUrl)) + '" target="_blank" rel="noopener noreferrer">Ver fuente ↗</a>' + (claim.match.check.sourceFile ? '<a class="source-link" href="' + escapeHtml(localFileUrl(claim.match.check.sourceFile)) + '" target="_blank" rel="noopener">Abrir extracto ↗</a>' : "") + '</div>' : "") + '</div>'
        : '<div class="evidence-match"><b>' + (claim.status === "no_evidence" ? "Sin evidencia coincidente en los archivos analizados" : "No se pudo verificar con las fuentes disponibles") + '</b><p>' +
          (claim.status === "no_evidence" ? "Se buscaron fuentes de datos cargadas, pero no se halló un fragmento relacionado. La ausencia de coincidencia no demuestra que la afirmación sea falsa." : "Faltan datos, código ejecutable seguro o referencias verificables para comprobarla. Confirma la afirmación en el artículo y sus suplementos.") + '</p></div>';
      var review = reviews[claim.id];
      var reviewedText = review ? (review.status === "confirmed" ? "Marcaste: coincide" : review.status === "context" ? "Marcaste: falta contexto" : "Marcaste: no procede") : "";
      var isTracking = expandedClaims[claim.id] === true;
      return '<article class="claim-item ' + escapeHtml(claim.status) + '-claim">' +
        '<div class="claim-top"><span class="claim-label">' + escapeHtml(claim.documentPath || claim.documentName) + ' · ' + escapeHtml(claim.claimLocation) + ' · ' + escapeHtml(claim.type) + '</span><span class="claim-status ' + escapeHtml(claim.status) + '">' + statusLabel(claim.status) + '</span></div>' +
        '<p class="claim-quote">“' + escapeHtml(claim.sentence) + '”</p>' + evidence +
        '<div class="claim-actions"><button class="track-button ' + (isTracking ? "chosen" : "") + '" type="button" data-track-claim="' + escapeHtml(claim.id) + '" aria-expanded="' + isTracking + '" aria-controls="tracking-' + escapeHtml(claim.id) + '">' + (isTracking ? "Ocultar seguimiento −" : "Seguimiento +") + '</button><span class="claim-label">TU REVISIÓN</span><button class="review-button ' + (review && review.status === "confirmed" ? "chosen" : "") + '" data-review="confirmed" data-claim="' + escapeHtml(claim.id) + '">Coincide</button><button class="review-button ' + (review && review.status === "context" ? "chosen" : "") + '" data-review="context" data-claim="' + escapeHtml(claim.id) + '">Falta contexto</button><button class="review-button ' + (review && review.status === "dismissed" ? "chosen" : "") + '" data-review="dismissed" data-claim="' + escapeHtml(claim.id) + '">Descartar</button><span class="claim-review-state">' + escapeHtml(reviewedText) + '</span></div>' +
        (isTracking ? renderTracking(claim) : "") + '</article>';
    }).join("");
  }

  function formatBytes(bytes) {
    if (!bytes) return "Texto pegado";
    return bytes < 1024 ? "<1 KB" : bytes < 1024 * 1024 ? (bytes / 1024).toFixed(0) + " KB" : (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function formatAuditNumber(value) {
    return Number(value).toLocaleString("es-ES", { maximumFractionDigits: 3 });
  }

  function renderTracking(claim) {
    if (!claim.matches.length) {
      return '<div class="tracking-panel" id="tracking-' + escapeHtml(claim.id) + '"><div class="tracking-file"><span>AFIRMACIÓN LOCALIZADA</span><b>' + escapeHtml(claim.documentPath || claim.documentName) + ' · ' + escapeHtml(claim.claimLocation) + '</b><small>' + formatBytes(claim.documentSize) + ' · ' + claim.documentLength.toLocaleString("es-ES") + ' caracteres</small></div><p class="tracking-empty">No se encontró un fragmento relacionado entre las fuentes disponibles. Busca manualmente la afirmación en el artículo y sus suplementos.</p></div>';
    }
    return '<div class="tracking-panel" id="tracking-' + escapeHtml(claim.id) + '"><div class="tracking-file"><span>AFIRMACIÓN LOCALIZADA</span><b>' + escapeHtml(claim.documentPath || claim.documentName) + ' · ' + escapeHtml(claim.claimLocation) + '</b><small>' + formatBytes(claim.documentSize) + ' · ' + claim.documentLength.toLocaleString("es-ES") + ' caracteres · ' + escapeHtml(statusLabel(claim.status)) + '</small></div><h4>Evidencias localizadas y similitudes candidatas</h4>' +
      claim.matches.map(function (candidate, index) {
        var sourceLink = candidate.check.sourceUrl && candidate.check.sourceUrl !== "#"
          ? '<a class="source-link" href="' + escapeHtml(safeExternalUrl(candidate.check.sourceUrl)) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(candidate.check.sourceLabel) + ' ↗</a>'
          : '<span class="source-link">Archivo analizado: ' + escapeHtml(candidate.check.sourceLabel) + '</span>';
        var calculations = candidate.verifiedCalculations.length
          ? '<p class="tracking-calculation">Comprobación aritmética: ' + escapeHtml(candidate.verifiedCalculations.map(function (item) { return item.formula; }).join("; ")) + '</p>'
          : "";
        var exactValues = candidate.foundValues.filter(function (value) {
          return !candidate.verifiedCalculations.some(function (calculation) { return sameNumber(value, calculation.value); });
        });
        var matchingNumbers = exactValues.length ? exactValues.map(formatAuditNumber).join(", ") : "ninguna";
        if (candidate.verifiedCalculations.length) {
          matchingNumbers += (exactValues.length ? " · " : "") + "derivado " + candidate.verifiedCalculations.map(function (item) {
            return item.value.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + "%";
          }).join(", ");
        }
        return '<article class="tracking-evidence"><div class="tracking-evidence-heading"><b>' + (index + 1) + '. ' + escapeHtml(candidate.check.title) + '</b><span>Similitud orientativa ' + candidate.similarity + '%</span></div>' +
          '<p>' + escapeHtml(candidate.check.value) + '</p><small>Ubicación: ' + escapeHtml(candidate.check.locator) + ' · Términos en común: ' + escapeHtml(candidate.matchedTerms.join(", ")) + '. Cifras coincidentes: ' + escapeHtml(matchingNumbers) + '.</small>' +
          calculations + '<p class="tracking-context">' + escapeHtml(candidate.check.context) + '</p><div class="claim-source-links">' + sourceLink +
          (candidate.check.sourceFile ? '<a class="source-link" href="' + escapeHtml(localFileUrl(candidate.check.sourceFile)) + '" target="_blank" rel="noopener">Abrir extracto ↗</a>' : "") + '</div></article>';
      }).join("") + '<p class="tracking-disclaimer">La similitud mide coincidencias de términos y cifras, no la probabilidad de que una afirmación sea verdadera. Confirme el contexto en la fuente original.</p></div>';
  }

  function renderDocumentComparison(documentCount) {
    var section = document.getElementById("document-comparison");
    latestComparisons = [];
    section.hidden = documentCount < 2;
    if (section.hidden) return 0;

    var evidenceGroups = Object.create(null);
    latestClaims.forEach(function (claim) {
      (claim.matches || []).forEach(function (match) {
        if (!match.foundValues.length) return;
        var checkId = match.check.id;
        if (!evidenceGroups[checkId]) evidenceGroups[checkId] = Object.create(null);
        if (!evidenceGroups[checkId][claim.documentId]) evidenceGroups[checkId][claim.documentId] = [];
        evidenceGroups[checkId][claim.documentId].push({ claim: claim, match: match });
      });
    });

    var comparisons = [];
    var comparedPairs = Object.create(null);
    function pairKey(left, right) {
      return [left.id, right.id].sort().join("|");
    }
    Object.keys(evidenceGroups).some(function (checkId) {
      var documentGroups = evidenceGroups[checkId];
      var documentIds = Object.keys(documentGroups);
      for (var leftDocument = 0; leftDocument < documentIds.length && comparisons.length < 40; leftDocument += 1) {
        for (var rightDocument = leftDocument + 1; rightDocument < documentIds.length && comparisons.length < 40; rightDocument += 1) {
          var leftEntries = documentGroups[documentIds[leftDocument]];
          var rightEntries = documentGroups[documentIds[rightDocument]];
          for (var leftIndex = 0; leftIndex < leftEntries.length && comparisons.length < 40; leftIndex += 1) {
            for (var rightIndex = 0; rightIndex < rightEntries.length && comparisons.length < 40; rightIndex += 1) {
              var left = leftEntries[leftIndex].claim;
              var right = rightEntries[rightIndex].claim;
              var evidencePair = pairKey(left, right);
              if (comparedPairs[evidencePair]) continue;
              comparedPairs[evidencePair] = true;
              var sharedNumbers = left.numbers.filter(function (leftNumber) {
                return right.numbers.some(function (rightNumber) { return sameNumber(leftNumber.value, rightNumber.value); });
              });
              var leftOnlyNumbers = left.numbers.filter(function (leftNumber) {
                return !right.numbers.some(function (rightNumber) { return sameNumber(leftNumber.value, rightNumber.value); });
              });
              var rightOnlyNumbers = right.numbers.filter(function (rightNumber) {
                return !left.numbers.some(function (leftNumber) { return sameNumber(rightNumber.value, leftNumber.value); });
              });
              var similarity = Math.round(sharedNumbers.length / Math.max(left.numbers.length, right.numbers.length, 1) * 100);
              comparisons.push({
                left: left,
                right: right,
                check: leftEntries[leftIndex].match.check,
                sharedNumbers: sharedNumbers,
                leftOnlyNumbers: leftOnlyNumbers,
                rightOnlyNumbers: rightOnlyNumbers,
                similarity: similarity,
                direct: false
              });
            }
          }
        }
      }
      return comparisons.length >= 40;
    });

    var claimsByTerm = Object.create(null);
    var candidatePairs = [];
    var candidatePairSet = Object.create(null);
    latestClaims.forEach(function (claim, claimIndex) {
      meaningfulTerms(claim.sentence).filter(function (term) { return term.length >= 4; }).forEach(function (term) {
        var priorClaims = claimsByTerm[term] || [];
        priorClaims.forEach(function (priorIndex) {
          if (candidatePairs.length >= 5000) return;
          var priorClaim = latestClaims[priorIndex];
          if (priorClaim.documentId === claim.documentId) return;
          var key = pairKey(priorClaim, claim);
          if (comparedPairs[key] || candidatePairSet[key]) return;
          candidatePairSet[key] = true;
          candidatePairs.push([priorIndex, claimIndex]);
        });
        if (!claimsByTerm[term]) claimsByTerm[term] = [];
        if (claimsByTerm[term].length >= 40) claimsByTerm[term].shift();
        claimsByTerm[term].push(claimIndex);
      });
    });

    candidatePairs.some(function (pair) {
        if (comparisons.length >= 40) return true;
        var left = latestClaims[pair[0]];
        var right = latestClaims[pair[1]];
        var evidencePair = pairKey(left, right);
        var leftTerms = meaningfulTerms(left.sentence);
        var rightTerms = meaningfulTerms(right.sentence);
        var sharedTerms = leftTerms.filter(function (term) { return rightTerms.indexOf(term) !== -1; });
        if (sharedTerms.length < 2) return false;
        var sharedNumbers = left.numbers.filter(function (leftNumber) {
          return right.numbers.some(function (rightNumber) { return sameNumber(leftNumber.value, rightNumber.value); });
        });
        var leftOnlyNumbers = left.numbers.filter(function (leftNumber) {
          return !right.numbers.some(function (rightNumber) { return sameNumber(leftNumber.value, rightNumber.value); });
        });
        var rightOnlyNumbers = right.numbers.filter(function (rightNumber) {
          return !left.numbers.some(function (leftNumber) { return sameNumber(rightNumber.value, leftNumber.value); });
        });
        var termSimilarity = sharedTerms.length / Math.max(leftTerms.length, rightTerms.length, 1);
        var numberSimilarity = sharedNumbers.length / Math.max(left.numbers.length, right.numbers.length, 1);
        comparisons.push({
          left: left,
          right: right,
          check: { title: "Comparación temática directa" },
          sharedNumbers: sharedNumbers,
          leftOnlyNumbers: leftOnlyNumbers,
          rightOnlyNumbers: rightOnlyNumbers,
          sharedTerms: sharedTerms,
          similarity: Math.round((termSimilarity * 0.5 + numberSimilarity * 0.5) * 100),
          direct: true
        });
        comparedPairs[evidencePair] = true;
        return false;
      });

    document.getElementById("comparison-count").textContent = String(comparisons.length);
    document.getElementById("comparison-title").textContent = comparisons.length
      ? "Afirmaciones relacionadas en distintos archivos"
      : "Sin afirmaciones comparables detectadas";
    if (!comparisons.length) {
      document.getElementById("comparison-list").innerHTML = '<p class="comparison-empty">No se encontraron afirmaciones de archivos distintos vinculadas al mismo extracto estructurado. Abre «Seguimiento» en cada hallazgo para revisar sus fuentes por separado.</p>';
      return 0;
    }
    document.getElementById("comparison-list").innerHTML = comparisons.slice(0, 40).map(function (comparison) {
      var numberText = comparison.sharedNumbers.length
        ? "Cifras en común: " + comparison.sharedNumbers.map(function (item) { return item.value.toLocaleString("es-ES"); }).join(", ")
        : "No se detectaron cifras exactas en común.";
      var differentNumbers = "Solo en " + comparison.left.documentName + ": " + (comparison.leftOnlyNumbers.length ? comparison.leftOnlyNumbers.map(function (item) { return item.value.toLocaleString("es-ES"); }).join(", ") : "ninguna") +
        " · solo en " + comparison.right.documentName + ": " + (comparison.rightOnlyNumbers.length ? comparison.rightOnlyNumbers.map(function (item) { return item.value.toLocaleString("es-ES"); }).join(", ") : "ninguna");
      var source = !comparison.direct && comparison.check.sourceUrl && comparison.check.sourceUrl !== "#"
        ? '<a class="source-link" href="' + escapeHtml(safeExternalUrl(comparison.check.sourceUrl)) + '" target="_blank" rel="noopener noreferrer">Rastrear a ' + escapeHtml(comparison.check.sourceLabel) + ' · ' + escapeHtml(comparison.check.locator) + ' ↗</a>'
        : "";
      var basis = comparison.direct
        ? "Términos temáticos en común: " + escapeHtml(comparison.sharedTerms.join(", ")) + ". Similitud léxica y numérica orientativa:"
        : "Similitud numérica orientativa:";
      return '<article class="comparison-item"><div class="comparison-files"><span>' + escapeHtml(comparison.left.documentName) + '</span><b>↔</b><span>' + escapeHtml(comparison.right.documentName) + '</span></div><h4>' + escapeHtml(comparison.check.title) + '</h4>' +
        '<p class="comparison-statuses">Resultado preliminar: ' + escapeHtml(statusLabel(comparison.left.status)) + ' / ' + escapeHtml(statusLabel(comparison.right.status)) + '</p>' +
        '<div class="comparison-claims"><p>“' + escapeHtml(comparison.left.sentence) + '”</p><p>“' + escapeHtml(comparison.right.sentence) + '”</p></div>' +
        '<p class="comparison-similarity">' + basis + ' <b>' + comparison.similarity + '%</b> · ' + escapeHtml(numberText) + '</p><p class="comparison-differences">' + escapeHtml(differentNumbers) + '</p>' +
        '<p class="comparison-context">La similitud no implica que ambas afirmaciones midan la misma cohorte, unidad ni resultado. Revise las ubicaciones originales.</p>' + source + '</article>';
    }).join("");
    latestComparisons = comparisons.slice(0, 40);
    return comparisons.filter(function (comparison) {
      return comparison.leftOnlyNumbers.length > 0 && comparison.rightOnlyNumbers.length > 0;
    }).length;
  }

  function renderAnalysisSummary(counts) {
    var summary = document.getElementById("analysis-summary");
    var title = document.getElementById("summary-title");
    var status = document.getElementById("summary-status");
    var recommendation = document.getElementById("summary-recommendation");
    document.getElementById("summary-checked").textContent = counts.all;
    document.getElementById("summary-verified").textContent = counts.verified;
    document.getElementById("summary-matched").textContent = counts.match;
    document.getElementById("summary-discrepancies").textContent = counts.inconsistent;
    document.getElementById("summary-file-discrepancies").textContent = counts.fileDiscrepancies;
    document.getElementById("summary-no-evidence").textContent = counts.no_evidence;
    document.getElementById("summary-unverifiable").textContent = counts.not_verifiable;

    if (counts.inconsistent > 0 || counts.fileDiscrepancies > 0) {
      summary.className = "analysis-summary has-flags";
      title.textContent = counts.fileDiscrepancies > 0
        ? counts.fileDiscrepancies + (counts.fileDiscrepancies === 1 ? " posible diferencia entre archivos" : " posibles diferencias entre archivos")
        : counts.inconsistent + (counts.inconsistent === 1 ? " inconsistencia que requiere revisión" : " inconsistencias que requieren revisión");
      status.textContent = "Revisión recomendada";
      var reviewItems = [];
      if (counts.fileDiscrepancies) reviewItems.push(counts.fileDiscrepancies + (counts.fileDiscrepancies === 1 ? " diferencia entre archivos" : " diferencias entre archivos"));
      if (counts.inconsistent) reviewItems.push(counts.inconsistent + (counts.inconsistent === 1 ? " inconsistencia por afirmación" : " inconsistencias por afirmación"));
      recommendation.textContent = "Recomendación: revise " + reviewItems.join(" y ") + " en los archivos y ubicaciones indicados. Compruebe denominadores, unidades, cohortes, redondeo y métodos antes de concluir.";
    } else if (counts.not_verifiable > 0 || counts.no_evidence > 0) {
      summary.className = "analysis-summary needs-review";
      title.textContent = "Hay afirmaciones sin verificación suficiente";
      status.textContent = "Revisión manual pendiente";
      var missingEvidence = counts.no_evidence + counts.not_verifiable;
      recommendation.textContent = "Recomendación: revise " + missingEvidence + (missingEvidence === 1 ? " afirmación" : " afirmaciones") + " sin evidencia suficiente. Añada anexos o datos originales cuando estén disponibles; no encontrar una coincidencia no demuestra que la afirmación sea falsa.";
    } else if (!counts.all) {
      summary.className = "analysis-summary needs-review";
      title.textContent = "No se identificaron afirmaciones analizables";
      status.textContent = "Añada el texto del artículo";
      recommendation.textContent = "Cargue un artículo PDF/DOCX con texto extraíble o pegue su sección de resultados. Los datos y el código se usan como fuentes de evidencia, no como artículos que contengan afirmaciones.";
    } else {
      summary.className = "analysis-summary no-flags";
      title.textContent = "Verificadas: " + counts.verified + " · con evidencia relacionada: " + (counts.match + counts.verified);
      status.textContent = "Sin inconsistencias detectadas";
      recommendation.textContent = "Recomendación: confirme la fuente original, el contexto y el método de cada hallazgo. Una coincidencia textual o numérica no demuestra por sí sola la validez científica.";
    }
  }

  function setError(message) {
    elements.formError.textContent = message;
    elements.formError.hidden = !message;
  }

  function invalidateAnalysis() {
    latestClaims = [];
    latestComparisons = [];
    latestFileDiscrepancies = 0;
    expandedClaims = {};
    elements.resultsPanel.hidden = true;
    document.getElementById("document-comparison").hidden = true;
  }

  async function extractFile(file) {
    var relativePath = file.webkitRelativePath || file.name;
    var item;
    try {
      if (!window.SEA_DOCUMENT_READER) throw new Error("El lector de documentos no está disponible.");
      item = await window.SEA_DOCUMENT_READER.read(file);
    } catch (error) {
      console.error("No se pudo interpretar el archivo " + relativePath + ":", error);
      item = {
        id: "",
        name: file.name,
        path: relativePath,
        role: "unknown",
        type: "unsupported",
        size: file.size,
        text: "",
        segments: [],
        status: "not_verifiable",
        error: error.message || "No se pudo leer el archivo."
      };
    }
    item.path = relativePath;
    item.id = "upload-" + hashText(relativePath + "\n" + item.text + "\n" + file.size);
    var documentIdBase = item.id;
    var documentId = documentIdBase;
    var duplicate = 1;
    while (uploadedDocuments.some(function (item) { return item.id === documentId; })) {
      documentId = documentIdBase + "-duplicate-" + duplicate;
      duplicate += 1;
    }
    item.id = documentId;
    return item;
  }

  async function loadFiles(files) {
    if (!files.length) return;
    setError("");
    var loaded = 0;
    var unverifiable = 0;
    var truncated = [];
    var partial = 0;
    for (var index = 0; index < files.length; index += 1) {
      var item = await extractFile(files[index]);
      uploadedDocuments.push(item);
      loaded += 1;
      if (item.status === "not_verifiable") unverifiable += 1;
      if (item.truncated) truncated.push(item.path);
      if (item.rowsTruncated || item.segmentsTruncated) partial += 1;
    }
    elements.fileInput.value = "";
    elements.folderInput.value = "";
    if (loaded) {
      invalidateAnalysis();
      renderFileList();
      showToast(loaded + (loaded === 1 ? " archivo agregado." : " archivos agregados."));
    }
    var warnings = [];
    if (unverifiable) warnings.push(unverifiable + (unverifiable === 1 ? " archivo no se pudo interpretar y figura como No verificable." : " archivos no se pudieron interpretar y figuran como No verificables."));
    if (truncated.length) warnings.push(truncated.length + " PDF(s) se limitaron a las primeras 80 páginas.");
    if (partial) warnings.push(partial + (partial === 1 ? " archivo se limitó por tamaño de extracción." : " archivos se limitaron por tamaño de extracción."));
    if (warnings.length) {
      setError(warnings.join(" "));
    }
  }

  function removeUploadedFile(fileId) {
    uploadedDocuments = uploadedDocuments.filter(function (item) { return item.id !== fileId; });
    invalidateAnalysis();
    renderFileList();
  }

  function clearArticles() {
    uploadedDocuments = [];
    elements.articleText.value = "";
    elements.fileInput.value = "";
    elements.folderInput.value = "";
    setError("");
    updateCharacterCount();
    renderFileList();
    invalidateAnalysis();
    showToast("Se eliminaron del análisis los textos cargados.");
  }

  function exportReport() {
    var statusCounts = { verified: 0, match: 0, inconsistent: 0, no_evidence: 0, not_verifiable: 0 };
    latestClaims.forEach(function (claim) { statusCounts[claim.status] += 1; });
    var report = {
      generatedAt: new Date().toISOString(),
      notice: "Informe de apoyo, no dictamen científico. Las coincidencias no demuestran causalidad ni validez; confirme fuentes, contexto y métodos manualmente.",
      method: "Cotejo local de términos y cifras, inspección estática de código y cálculos aritméticos simples. No se consultaron servicios externos ni se ejecutó código.",
      summary: {
        findings: latestClaims.length,
        statuses: statusCounts,
        possibleDifferencesBetweenFiles: latestFileDiscrepancies
      },
      documents: uploadedDocuments.map(function (item) {
        return {
          path: item.path,
          role: item.role,
          type: item.type,
          status: item.status,
          error: item.error || null,
          extractedSegments: (item.segments || []).length,
          truncated: Boolean(item.truncated || item.rowsTruncated || item.segmentsTruncated)
        };
      }),
      findings: latestClaims.map(function (claim) {
        var review = getReviews()[claim.id];
        return {
          sentence: claim.sentence,
          type: claim.type,
          status: claim.status,
          statusLabel: statusLabel(claim.status),
          analyzedDocument: claim.documentPath,
          claimLocation: claim.claimLocation,
          evidence: claim.matches.map(function (candidate) {
            return {
              source: candidate.check.sourceLabel,
              locator: candidate.check.locator,
              excerpt: candidate.check.value,
              context: candidate.check.context,
              similarityPercent: candidate.similarity,
              commonTerms: candidate.matchedTerms,
              matchingNumbers: candidate.foundValues,
              calculations: candidate.verifiedCalculations.map(function (calculation) { return calculation.formula; }),
              sourceUrl: candidate.check.sourceUrl || null,
              localFile: candidate.check.sourceFile || null
            };
          }),
          humanReview: review ? review.status : "pending"
        };
      }),
      comparisons: latestComparisons.map(function (comparison) {
        return {
          leftDocument: comparison.left.documentPath,
          leftClaim: comparison.left.sentence,
          leftStatus: statusLabel(comparison.left.status),
          rightDocument: comparison.right.documentPath,
          rightClaim: comparison.right.sentence,
          rightStatus: statusLabel(comparison.right.status),
          sharedTerms: comparison.sharedTerms || [],
          sharedNumbers: comparison.sharedNumbers.map(function (item) { return item.value; }),
          leftOnlyNumbers: comparison.leftOnlyNumbers.map(function (item) { return item.value; }),
          rightOnlyNumbers: comparison.rightOnlyNumbers.map(function (item) { return item.value; }),
          similarityPercent: comparison.similarity,
          possibleDifference: comparison.leftOnlyNumbers.length > 0 && comparison.rightOnlyNumbers.length > 0,
          evidence: comparison.direct ? null : {
            title: comparison.check.title,
            source: comparison.check.sourceLabel,
            locator: comparison.check.locator
          }
        };
      })
    };
    var blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    var link = document.createElement("a");
    var reportUrl = URL.createObjectURL(blob);
    link.href = reportUrl;
    link.download = "scientific-evidence-auditor-report.json";
    link.click();
    window.setTimeout(function () { URL.revokeObjectURL(reportUrl); }, 1000);
  }

  document.addEventListener("click", function (event) {
    var target = event.target.closest("[data-go], [data-view], [data-study], [data-review], [data-track-claim], [data-remove-file], [data-filter], [data-library-card] .library-card-main, #export-button");
    if (!target) return;
    if (target.dataset.go) {
      event.preventDefault();
      showView(target.dataset.go);
    } else if (target.dataset.view) {
      showView(target.dataset.view);
    } else if (target.dataset.study) {
      showStudy(target.dataset.study);
    } else if (target.dataset.review) {
      if (saveReview(target.dataset.claim, target.dataset.review)) {
        renderClaims();
        showToast("Revisión guardada en este navegador.");
      }
    } else if (target.dataset.trackClaim) {
      expandedClaims[target.dataset.trackClaim] = !expandedClaims[target.dataset.trackClaim];
      renderClaims();
    } else if (target.dataset.removeFile) {
      removeUploadedFile(target.dataset.removeFile);
    } else if (target.dataset.filter) {
      activeFilter = target.dataset.filter;
      document.querySelectorAll(".filter-chip").forEach(function (chip) { chip.classList.toggle("selected", chip.dataset.filter === activeFilter); });
      renderClaims();
    } else if (target.matches(".library-card-main")) {
      var card = target.closest(".library-card");
      var open = card.classList.toggle("open");
      target.setAttribute("aria-expanded", String(open));
      target.querySelector(".library-expand").textContent = open ? "−" : "＋";
    } else if (target.id === "export-button") {
      exportReport();
    }
  });

  document.addEventListener("keydown", function (event) {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches(".study-card, .library-card-main")) {
      event.preventDefault();
      event.target.click();
    }
  });

  elements.articleText.addEventListener("input", function () {
    updateCharacterCount();
    if (!elements.resultsPanel.hidden) invalidateAnalysis();
  });
  elements.librarySearch.addEventListener("input", renderLibrary);
  elements.fileInput.addEventListener("change", function (event) {
    loadFiles(Array.prototype.slice.call(event.target.files || []));
  });
  elements.folderInput.addEventListener("change", function (event) {
    loadFiles(Array.prototype.slice.call(event.target.files || []));
  });
  document.getElementById("clear-articles").addEventListener("click", clearArticles);
  elements.analyzeButton.addEventListener("click", function () {
    var text = elements.articleText.value.trim();
    var documents = uploadedDocuments.slice();
    if (text) {
      var pastedSegments = [];
      var pastedOffset = 0;
      text.split(/\n+/).forEach(function (line, index) {
        pastedSegments.push({
          text: line,
          location: "Línea " + (index + 1),
          start: pastedOffset,
          end: pastedOffset + line.length,
          calculations: []
        });
        pastedOffset += line.length + 1;
      });
      documents.push({
        id: "pasted-" + hashText(text),
        name: "Texto pegado",
        path: "Texto pegado",
        text: text,
        size: new Blob([text]).size,
        type: "text",
        role: "article",
        status: "loaded",
        segments: pastedSegments
      });
    }
    if (!documents.length) {
      setError("Selecciona uno o varios archivos, o pega el texto que deseas analizar.");
      elements.articleText.focus();
      return;
    }
    setError("");
    prepareEvidenceIndex(documents);
    latestClaims = documents.reduce(function (findings, item) {
      return findings.concat(analyzeText(item.text, item, documents));
    }, []);
    expandedClaims = {};
    activeFilter = "all";
    document.querySelectorAll(".filter-chip").forEach(function (chip) { chip.classList.toggle("selected", chip.dataset.filter === "all"); });
    renderClaims();
    elements.resultsPanel.hidden = false;
    elements.resultsPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.getElementById("help-button").addEventListener("click", function () { document.getElementById("help-dialog").showModal(); });
  document.getElementById("help-close").addEventListener("click", function () { document.getElementById("help-dialog").close(); });
  document.getElementById("help-ok").addEventListener("click", function () { document.getElementById("help-dialog").close(); });
  document.getElementById("note-dismiss").addEventListener("click", function () { document.querySelector(".bottom-note").hidden = true; });

  try {
    var data = window.SCIENTIFIC_EVIDENCE;
    if (!data || !Array.isArray(data.papers) || !data.papers.length) throw new Error("El catálogo no contiene estudios.");
    papers = data.papers;
    renderNavigation();
    renderOverview();
    renderLibrary();
  } catch (error) {
    console.error("No se pudo cargar el catálogo de evidencia:", error);
    elements.studyGrid.innerHTML = '<div class="empty-state">No se pudo cargar evidence-data.js. Comprueba que el archivo esté junto a index.html.</div>';
    elements.libraryList.innerHTML = '<div class="empty-state">No se pudo cargar el catálogo de fuentes.</div>';
  }
}());
