window.SCIENTIFIC_EVIDENCE = {
  "papers": [
    {
      "id": "meigs-2008",
      "index": "01",
      "title": "Genotype Score in Addition to Common Risk Factors for Prediction of Type 2 Diabetes",
      "authors": "Meigs et al.",
      "year": 2008,
      "journal": "The New England Journal of Medicine",
      "topic": "Diabetes tipo 2",
      "doi": "10.1056/NEJMoa0804742",
      "articleUrl": "https://doi.org/10.1056/NEJMoa0804742",
      "summary": "Evalúa si un puntaje genético mejora la predicción de diabetes tipo 2 frente a factores de riesgo clínicos. El conjunto contiene extractos de la Tabla 3 y la Figura 1B, además de una corrección editorial.",
      "sources": [
        {
          "label": "Artículo publicado",
          "file": "01_Meigs_2008_Type_2_Diabetes/paper.pdf",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2746946/",
          "description": "Artículo en PubMed Central. Revisar junto con la corrección."
        },
        {
          "label": "Tabla 3 · discriminación del modelo",
          "file": "01_Meigs_2008_Type_2_Diabetes/data/table_3_model_discrimination.csv",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2746946/#T3",
          "description": "Estadísticos C, intervalos de confianza y valores p extraídos de la publicación."
        },
        {
          "label": "Figura 1B · casos incidentes",
          "file": "01_Meigs_2008_Type_2_Diabetes/data/figure_1b_diabetes_incidence_counts.csv",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2746946/#F1",
          "description": "Conteos publicados de participantes en riesgo y casos incidentes por puntaje genético."
        },
        {
          "label": "Corrección editorial",
          "file": "01_Meigs_2008_Type_2_Diabetes/supplements/correction.pdf",
          "url": "https://web.stanford.edu/class/gene210/files/readings/poor-prediction-t2dm-nejm.pdf",
          "description": "La copia del artículo contiene una corrección a la Tabla 2 y la Figura 1A."
        }
      ],
      "checks": [
        {
          "id": "meigs-cstat-sex",
          "title": "Discriminación del modelo · sexo",
          "value": "C = 0,534 sin puntaje; 0,581 con puntaje (p = 0,01)",
          "anchors": ["diabetes", "puntaje genético", "type 2 diabetes"],
          "terms": ["diabetes", "puntaje", "genético", "c-statistic", "c statistic", "discriminación"],
          "context": "Modelo con sexo como predictor. Los estadísticos C y el valor p se transcribieron de la Tabla 3.",
          "locator": "Tabla 3",
          "sourceLabel": "Extracto de Tabla 3",
          "sourceUrl": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2746946/#T3",
          "sourceFile": "01_Meigs_2008_Type_2_Diabetes/data/table_3_model_discrimination.csv",
          "numbers": [0.534, 0.581, 0.01]
        },
        {
          "id": "meigs-cstat-clinical",
          "title": "Discriminación del modelo · factores clínicos",
          "value": "C = 0,900 sin puntaje; 0,901 con puntaje (p = 0,49)",
          "anchors": ["diabetes", "puntaje genético", "type 2 diabetes"],
          "terms": ["diabetes", "puntaje", "genético", "c-statistic", "c statistic", "factores clínicos", "discriminación"],
          "context": "Modelo con factores de riesgo clínicos. La diferencia del estadístico C no fue significativa en el extracto (p = 0,49).",
          "locator": "Tabla 3",
          "sourceLabel": "Extracto de Tabla 3",
          "sourceUrl": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2746946/#T3",
          "sourceFile": "01_Meigs_2008_Type_2_Diabetes/data/table_3_model_discrimination.csv",
          "numbers": [0.9, 0.901, 0.49]
        },
        {
          "id": "meigs-incidence-low",
          "title": "Casos incidentes · puntaje 7–15",
          "value": "41 casos entre 605 participantes en riesgo",
          "anchors": ["diabetes", "puntaje genético", "genotype score"],
          "terms": ["diabetes", "incidencia", "incidentes", "puntaje genético", "genotype score"],
          "context": "Conteos de la cohorte de la Figura 1B. El porcentaje derivado no se incluye como resultado publicado en este extracto.",
          "locator": "Figura 1B, leyenda",
          "sourceLabel": "Extracto de Figura 1B",
          "sourceUrl": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2746946/#F1",
          "sourceFile": "01_Meigs_2008_Type_2_Diabetes/data/figure_1b_diabetes_incidence_counts.csv",
          "numbers": [7, 15, 41, 605]
        },
        {
          "id": "meigs-incidence-mid",
          "title": "Casos incidentes · puntaje 16–20",
          "value": "169 casos entre 1.562 participantes en riesgo",
          "anchors": ["diabetes", "puntaje genético", "genotype score"],
          "terms": ["diabetes", "incidencia", "incidentes", "puntaje genético", "genotype score"],
          "context": "Conteos de la cohorte de la Figura 1B.",
          "locator": "Figura 1B, leyenda",
          "sourceLabel": "Extracto de Figura 1B",
          "sourceUrl": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2746946/#F1",
          "sourceFile": "01_Meigs_2008_Type_2_Diabetes/data/figure_1b_diabetes_incidence_counts.csv",
          "numbers": [16, 20, 169, 1562]
        }
      ]
    },
    {
      "id": "cohen-2018",
      "index": "02",
      "title": "Detection and localization of surgically resectable cancers with a multi-analyte blood test",
      "authors": "Cohen et al.",
      "year": 2018,
      "journal": "Science",
      "topic": "Detección de cáncer",
      "doi": "10.1126/science.aar3247",
      "articleUrl": "https://doi.org/10.1126/science.aar3247",
      "summary": "Estudio de CancerSEEK, una prueba sanguínea multi-analito. El conjunto incluye el artículo y el libro de trabajo suplementario de autores (tablas S1–S11); sus hojas no se han normalizado para la comparación automática.",
      "sources": [
        {
          "label": "Artículo publicado",
          "file": "02_Cohen_2018_CancerSEEK/paper.pdf",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6080308/",
          "description": "Artículo publicado en Science, disponible en PubMed Central."
        },
        {
          "label": "Libro suplementario · tablas S1–S11",
          "file": "02_Cohen_2018_CancerSEEK/data/supplementary_tables_S1_to_S11.xlsx",
          "url": "https://github.com/cristomasetti/CancerSEEKv1",
          "description": "Libro de trabajo de autores con once hojas suplementarias; consultar las unidades, cohortes y notas de cada tabla."
        }
      ],
      "checks": []
    },
    {
      "id": "strittmatter-1993",
      "index": "03",
      "title": "Apolipoprotein E: high-avidity binding to beta-amyloid and increased frequency of type 4 allele in late-onset familial Alzheimer disease",
      "authors": "Strittmatter et al.",
      "year": 1993,
      "journal": "Proceedings of the National Academy of Sciences",
      "topic": "Alzheimer · APOE",
      "doi": "10.1073/pnas.90.5.1977",
      "articleUrl": "https://doi.org/10.1073/pnas.90.5.1977",
      "summary": "Artículo sobre APOE y Alzheimer familiar de inicio tardío. El conjunto contiene frecuencias alélicas transcritas de la Tabla 1 y una comparación separada con un paciente por familia; son grupos distintos.",
      "sources": [
        {
          "label": "Artículo publicado",
          "file": "03_Strittmatter_1993_APOE_Alzheimers/paper.pdf",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC46003/",
          "description": "Artículo original y sus resultados publicados."
        },
        {
          "label": "Tabla 1 · frecuencias alélicas",
          "file": "03_Strittmatter_1993_APOE_Alzheimers/data/table_1_allele_frequencies.csv",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC46003/?page=4",
          "description": "Frecuencias y denominadores en cromosomas para casos familiares y dos grupos de control."
        },
        {
          "label": "Comparación · un paciente por familia",
          "file": "03_Strittmatter_1993_APOE_Alzheimers/data/reported_e4_frequency_one_patient_per_family.csv",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC46003/",
          "description": "Comparación reportada por separado; incluye 30 personas afectadas, una por familia."
        }
      ],
      "checks": [
        {
          "id": "apo-e4-table1",
          "title": "Frecuencia APOE ε4 · casos familiares",
          "value": "0,52 en casos familiares; 0,16 en controles del estudio",
          "anchors": ["alzheimer", "apoe", "e4", "ε4"],
          "terms": ["alzheimer", "apoe", "e4", "ε4", "alelo", "frecuencia alélica"],
          "context": "Tabla 1; los denominadores reportados son cromosomas (166 en casos y 182 en controles del estudio). No confundir con la comparación de un paciente por familia.",
          "locator": "Tabla 1",
          "sourceLabel": "Extracto de Tabla 1",
          "sourceUrl": "https://pmc.ncbi.nlm.nih.gov/articles/PMC46003/?page=4",
          "sourceFile": "03_Strittmatter_1993_APOE_Alzheimers/data/table_1_allele_frequencies.csv",
          "numbers": [0.52, 0.16, 166, 182]
        },
        {
          "id": "apo-e4-one-per-family",
          "title": "Frecuencia APOE ε4 · un caso por familia",
          "value": "0,50 en 30 personas afectadas; 0,16 en 91 controles",
          "anchors": ["alzheimer", "apoe", "e4", "ε4"],
          "terms": ["alzheimer", "apoe", "e4", "ε4", "paciente por familia", "familias"],
          "context": "Comparación separada del resultado de la Tabla 1. No combina los mismos casos ni los mismos denominadores.",
          "locator": "Resumen y resultados",
          "sourceLabel": "Extracto de comparación publicada",
          "sourceUrl": "https://pmc.ncbi.nlm.nih.gov/articles/PMC46003/",
          "sourceFile": "03_Strittmatter_1993_APOE_Alzheimers/data/reported_e4_frequency_one_patient_per_family.csv",
          "numbers": [0.5, 0.16, 30, 91]
        }
      ]
    },
    {
      "id": "parsons-2008",
      "index": "04",
      "title": "An Integrated Genomic Analysis of Human Glioblastoma Multiforme",
      "authors": "Parsons et al.",
      "year": 2008,
      "journal": "Science",
      "topic": "Genómica · glioblastoma",
      "doi": "10.1126/science.1164382",
      "articleUrl": "https://doi.org/10.1126/science.1164382",
      "summary": "Análisis genómico integrado de glioblastoma. Los extractos disponibles incluyen frecuencias de alteración de la Tabla 2 y medianas de supervivencia de la Figura 2; no se incluyen tiempos individuales ni censura.",
      "sources": [
        {
          "label": "Artículo publicado",
          "file": "04_Parsons_2008_Glioblastoma/paper.pdf",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2820389/",
          "description": "Versión Science Express del artículo, disponible en PubMed Central."
        },
        {
          "label": "Tabla 2 · genes frecuentemente alterados",
          "file": "04_Parsons_2008_Glioblastoma/data/table_2_frequently_altered_genes.csv",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2820389/#T2",
          "description": "Conteos de tumores y frecuencias de alteraciones reportados en la Tabla 2."
        },
        {
          "label": "Figura 2 · resumen de supervivencia IDH1",
          "file": "04_Parsons_2008_Glioblastoma/data/figure_2_idh1_survival_summary.csv",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2820389/#F2",
          "description": "Tamaños de grupo y medianas de supervivencia de la leyenda de la Figura 2; no permite reanalizar la supervivencia individual."
        },
        {
          "label": "Datos procesados · ParsonsGBM08",
          "file": "04_Parsons_2008_Glioblastoma/data/ParsonsGBM08.rda",
          "url": "https://bioconductor.org/packages/3.6/bioc/src/contrib/CancerMutationAnalysis_1.20.0.tar.gz",
          "description": "Objetos procesados del estudio distribuidos en el paquete Bioconductor CancerMutationAnalysis."
        }
      ],
      "checks": [
        {
          "id": "parsons-idh1-frequency",
          "title": "Alteraciones IDH1",
          "value": "12 de 105 tumores con mutación puntual; 11 % de alteración total",
          "anchors": ["glioblastoma", "idh1"],
          "terms": ["glioblastoma", "idh1", "mutación", "alteración"],
          "context": "Tabla 2. El porcentaje de alteración total y el conteo de mutaciones son medidas distintas.",
          "locator": "Tabla 2",
          "sourceLabel": "Extracto de Tabla 2",
          "sourceUrl": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2820389/#T2",
          "sourceFile": "04_Parsons_2008_Glioblastoma/data/table_2_frequently_altered_genes.csv",
          "numbers": [12, 105, 11]
        },
        {
          "id": "parsons-tp53-frequency",
          "title": "Alteraciones TP53",
          "value": "35 % de mutaciones puntuales; 40 % con cualquier alteración",
          "anchors": ["glioblastoma", "tp53"],
          "terms": ["glioblastoma", "tp53", "mutación", "alteración"],
          "context": "Tabla 2. La frecuencia de mutación puntual se calcula en 105 tumores; cualquier alteración también incluye otros tipos de alteración.",
          "locator": "Tabla 2",
          "sourceLabel": "Extracto de Tabla 2",
          "sourceUrl": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2820389/#T2",
          "sourceFile": "04_Parsons_2008_Glioblastoma/data/table_2_frequently_altered_genes.csv",
          "numbers": [35, 40]
        },
        {
          "id": "parsons-egfr-frequency",
          "title": "Alteraciones EGFR",
          "value": "14 % de mutaciones puntuales; 23 % de amplificaciones; 37 % con cualquier alteración",
          "anchors": ["glioblastoma", "egfr"],
          "terms": ["glioblastoma", "egfr", "mutación", "alteración", "amplificación"],
          "context": "Tabla 2; los tipos de alteración tienen denominadores distintos.",
          "locator": "Tabla 2",
          "sourceLabel": "Extracto de Tabla 2",
          "sourceUrl": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2820389/#T2",
          "sourceFile": "04_Parsons_2008_Glioblastoma/data/table_2_frequently_altered_genes.csv",
          "numbers": [14, 23, 37]
        },
        {
          "id": "parsons-idh1-survival",
          "title": "Supervivencia mediana por estado IDH1",
          "value": "3,8 años (mutante, n = 11); 1,1 años (tipo silvestre, n = 79)",
          "anchors": ["glioblastoma", "idh1"],
          "terms": ["glioblastoma", "idh1", "supervivencia", "mediana"],
          "context": "Resumen de la leyenda de Figura 2. La tabla contiene solo medianas y tamaños de grupo, no eventos individuales ni censura.",
          "locator": "Figura 2, leyenda",
          "sourceLabel": "Extracto de Figura 2",
          "sourceUrl": "https://pmc.ncbi.nlm.nih.gov/articles/PMC2820389/#F2",
          "sourceFile": "04_Parsons_2008_Glioblastoma/data/figure_2_idh1_survival_summary.csv",
          "numbers": [3.8, 11, 1.1, 79]
        }
      ]
    },
    {
      "id": "mathys-2019",
      "index": "05",
      "title": "Single-cell transcriptomic analysis of Alzheimer’s disease",
      "authors": "Mathys et al.",
      "year": 2019,
      "journal": "Nature",
      "topic": "Alzheimer · célula única",
      "doi": "10.1038/s41586-019-1195-2",
      "articleUrl": "https://doi.org/10.1038/s41586-019-1195-2",
      "summary": "Análisis transcriptómico de Alzheimer a nivel de célula única. El conjunto incluye el artículo corregido, materiales suplementarios y ocho hojas de cálculo originales; las tablas todavía no están normalizadas para cotejo automático.",
      "sources": [
        {
          "label": "Artículo corregido",
          "file": "05_Mathys_2019_Alzheimers_Single_Cell/paper.pdf",
          "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC6865822/",
          "description": "Artículo publicado y corregido, disponible en PubMed Central."
        },
        {
          "label": "Información suplementaria",
          "file": "05_Mathys_2019_Alzheimers_Single_Cell/supplements/supplementary_information.pdf",
          "url": "https://media.springernature.com/original/springer-static/esm/art%3A10.1038%2Fs41586-019-1195-2/MediaObjects/41586_2019_1195_MOESM1_ESM.pdf",
          "description": "Métodos y figuras suplementarios publicados por la revista."
        },
        {
          "label": "Corrección de autores",
          "file": "05_Mathys_2019_Alzheimers_Single_Cell/supplements/author_correction.pdf",
          "url": "https://www.nature.com/articles/s41586-019-1329-6.pdf",
          "description": "Corrección de autores publicada."
        },
        {
          "label": "Tabla suplementaria 01",
          "file": "05_Mathys_2019_Alzheimers_Single_Cell/data/supplementary_table_01.xlsx",
          "url": "https://media.springernature.com/original/springer-static/esm/art%3A10.1038%2Fs41586-019-1195-2/MediaObjects/41586_2019_1195_MOESM3_ESM.xlsx",
          "description": "Hoja suplementaria del editor. Archivo original disponible localmente; sus celdas no se han normalizado para cotejo automático."
        },
        {
          "label": "Tabla suplementaria 02",
          "file": "05_Mathys_2019_Alzheimers_Single_Cell/data/supplementary_table_02.xlsx",
          "url": "https://media.springernature.com/original/springer-static/esm/art%3A10.1038%2Fs41586-019-1195-2/MediaObjects/41586_2019_1195_MOESM4_ESM.xlsx",
          "description": "Hoja suplementaria del editor; celdas no normalizadas para cotejo automático."
        },
        {
          "label": "Tabla suplementaria 03",
          "file": "05_Mathys_2019_Alzheimers_Single_Cell/data/supplementary_table_03.xlsx",
          "url": "https://media.springernature.com/original/springer-static/esm/art%3A10.1038%2Fs41586-019-1195-2/MediaObjects/41586_2019_1195_MOESM5_ESM.xlsx",
          "description": "Hoja suplementaria del editor; celdas no normalizadas para cotejo automático."
        },
        {
          "label": "Tabla suplementaria 04",
          "file": "05_Mathys_2019_Alzheimers_Single_Cell/data/supplementary_table_04.xlsx",
          "url": "https://media.springernature.com/original/springer-static/esm/art%3A10.1038%2Fs41586-019-1195-2/MediaObjects/41586_2019_1195_MOESM6_ESM.xlsx",
          "description": "Hoja suplementaria del editor; celdas no normalizadas para cotejo automático."
        },
        {
          "label": "Tabla suplementaria 05",
          "file": "05_Mathys_2019_Alzheimers_Single_Cell/data/supplementary_table_05.xlsx",
          "url": "https://media.springernature.com/original/springer-static/esm/art%3A10.1038%2Fs41586-019-1195-2/MediaObjects/41586_2019_1195_MOESM7_ESM.xlsx",
          "description": "Hoja suplementaria del editor; celdas no normalizadas para cotejo automático."
        },
        {
          "label": "Tabla suplementaria 06",
          "file": "05_Mathys_2019_Alzheimers_Single_Cell/data/supplementary_table_06.xlsx",
          "url": "https://media.springernature.com/original/springer-static/esm/art%3A10.1038%2Fs41586-019-1195-2/MediaObjects/41586_2019_1195_MOESM8_ESM.xlsx",
          "description": "Hoja suplementaria del editor; celdas no normalizadas para cotejo automático."
        },
        {
          "label": "Tabla suplementaria 07",
          "file": "05_Mathys_2019_Alzheimers_Single_Cell/data/supplementary_table_07.xlsx",
          "url": "https://media.springernature.com/original/springer-static/esm/art%3A10.1038%2Fs41586-019-1195-2/MediaObjects/41586_2019_1195_MOESM9_ESM.xlsx",
          "description": "Hoja suplementaria del editor; celdas no normalizadas para cotejo automático."
        },
        {
          "label": "Tabla suplementaria 08",
          "file": "05_Mathys_2019_Alzheimers_Single_Cell/data/supplementary_table_08.xls",
          "url": "https://media.springernature.com/original/springer-static/esm/art%3A10.1038%2Fs41586-019-1195-2/MediaObjects/41586_2019_1195_MOESM10_ESM.xls",
          "description": "Hoja suplementaria del editor en formato XLS heredado; celdas no normalizadas para cotejo automático."
        },
        {
          "label": "Resumen de reporte",
          "file": "05_Mathys_2019_Alzheimers_Single_Cell/supplements/reporting_summary.pdf",
          "url": "https://media.springernature.com/original/springer-static/esm/art%3A10.1038%2Fs41586-019-1195-2/MediaObjects/41586_2019_1195_MOESM2_ESM.pdf",
          "description": "Reporting Summary publicado por la revista."
        }
      ],
      "checks": []
    }
  ]
};
