# Clinical Trial Data Analysis - Navigation Guide

## Overview

This folder contains Jupyter notebooks for analyzing clinical trial data from the TrialChain AI system. The analysis covers data quality, query management, signature compliance, and SDV (Source Data Verification) workload assessment.

## How to Navigate This Folder

**Follow these notebooks in order:**

1. **00_understand_data.ipynb** - START HERE
   - Introduction to clinical trial data concepts
   - Simple explanations with real examples
   - Business context and impact

2. **01_All_Files_Overview.ipynb** - NEXT
   - Data source structure (9 files available)
   - Why EDC_Metrics is the primary data source
   - File comparison and validation

3. **comprehensive_analysis.ipynb** - MAIN ANALYSIS
   - Complete data analysis across all metrics
   - Query analysis, signature compliance, SDV workload
   - Visualizations and actionable insights
   - AI-ready recommendations

---

## Notebook Descriptions

### 1. 00_understand_data.ipynb - Introduction

**Purpose:** Foundation for understanding clinical trial data

**What You'll Learn:**
- Clinical trial fundamentals and terminology
- Key metrics: queries, signatures, SDV, protocol deviations
- Real-world examples from actual trial data
- Business impact and cost implications

**Outputs:**
- Conceptual explanations with examples
- Basic visualizations (2-3 charts)
- Context for $2.6B drug development costs

**Estimated Time:** 10 minutes

---

### 2. 01_All_Files_Overview.ipynb - Data Structure

**Purpose:** Understand the data source architecture

**What You'll Learn:**
- Overview of 9 available data files in Study 1
- Why EDC_Metrics serves as the master data source
- Comparison showing data redundancy across files
- Detailed breakdown of 15 tabs within EDC_Metrics

**Outputs:**
- File comparison matrix
- Tab-by-tab content summary
- Data validation proof

**Estimated Time:** 5 minutes

---

### 3. comprehensive_analysis.ipynb - Complete Analysis

**Purpose:** Full-scale data analysis with actionable insights

**What You'll Learn:**
- Query analysis: volume, aging patterns, site distribution
- Signature compliance: missing signatures and regulatory risks
- SDV workload: page counts and CRA time estimates
- Protocol deviations: compliance issues and severity
- Risk scoring methodology
- AI-generated recommendations

**Outputs:**
- 6+ professional visualizations
- Site-level risk dashboard
- Prioritized action items
- Exported CSV and JSON files for downstream systems

**Estimated Time:** 15-20 minutes

---

## Quick Start

### Prerequisites

```bash
# Install Python dependencies
pip install pandas numpy matplotlib seaborn openpyxl jupyter

# Or use requirements file
pip install -r requirements.txt
```

### Running the Analysis

**Option 1: Complete Walkthrough (Recommended for First-Time Users)**
```bash
# Start Jupyter Notebook
jupyter notebook

# Open and run notebooks in sequence:
# 1. 00_understand_data.ipynb
# 2. 01_All_Files_Overview.ipynb
# 3. comprehensive_analysis.ipynb
```

**Option 2: Direct to Main Analysis (For Experienced Users)**
```bash
# Launch directly into comprehensive analysis
jupyter notebook comprehensive_analysis.ipynb
```

**Option 3: Programmatic Extraction (Fastest)**
```bash
# Run TypeScript data extraction from project root
cd ../
npx tsx src/scripts/test-data-only.ts

# Returns to analysis folder
cd analysis
```

---

## Folder Structure

```
Uni/
├── analysis/                          (You are here)
│   ├── README.md                      - This navigation guide
│   ├── requirements.txt               - Python dependencies
│   ├── 00_understand_data.ipynb       - Step 1: Introduction
│   ├── 01_All_Files_Overview.ipynb    - Step 2: Data structure
│   ├── comprehensive_analysis.ipynb   - Step 3: Full analysis
│   └── outputs/                       - Generated analysis files
│       ├── study_metrics.csv          - Exported metrics
│       └── comprehensive_agent_input.json - AI agent input
│
├── Data/                              - Clinical trial source data
│   └── Study 1/                       - Example study folder
│       └── EDC_Metrics.xlsx           - Master data file
│
├── src/                               - TypeScript implementation
│   ├── core/cdc/                      - CDC system
│   ├── agents/                        - AI agents
│   └── scripts/                       - Utility scripts
│
└── README.md                          - Project overview
```

---

## Expected Outcomes

### Knowledge Gained

After completing all notebooks, you will understand:

- Clinical trial data fundamentals and terminology
- Data source architecture (why EDC_Metrics is sufficient)
- Key performance indicators: queries, signatures, SDV, deviations
- Site-level risk assessment methodology
- How to identify operational bottlenecks

### Insights Generated

Example metrics from Study 1 analysis:

- **Query Volume:** 574 total queries (98 aged over 30 days)
- **Top Site:** Site 15 with 102 queries requiring attention
- **Signature Compliance:** 1167 signature issues (regulatory risk)
- **Risk Assessment:** Overall risk score of 68.5% (HIGH RISK)
- **SDV Workload:** 7351 pages requiring verification

### Deliverables

- **study_metrics.csv** - Structured metrics for all analyzed studies
- **comprehensive_agent_input.json** - Formatted data for AI agent consumption
- **Visualizations** - Charts, heatmaps, and risk dashboards
- **Recommendations** - Prioritized action items with time estimates

---

## Key Metrics Explained

### Queries

**Definition:** Data discrepancies or questions requiring resolution

**Example:** Site 2 entered an incorrect visit date that conflicts with protocol timeline

**Impact:** Each unresolved query delays database lock and extends trial duration. High query volumes indicate data quality issues or site training gaps.

### Signatures

**Definition:** Electronic signatures required on case report forms (eCRFs)

**Example:** 1167 forms awaiting investigator signature across multiple sites

**Impact:** Missing signatures create regulatory compliance risks. FDA audits flag unsigned forms as critical findings.

### SDV (Source Data Verification)

**Definition:** Pages requiring Clinical Research Associate (CRA) verification against source documents

**Example:** 640 pages pending verification at Site 15

**Impact:** Each page requires approximately 5 minutes of CRA time. 640 pages = 53 hours of work. High SDV backlogs delay monitoring visits and increase costs.

### Protocol Deviations

**Definition:** Instances where study procedures deviated from approved protocol

**Example:** Patient visit occurred outside the protocol-specified window (Day 30 ± 3 days)

**Impact:** Deviations must be documented, assessed for impact on data integrity, and reported to IRB/Ethics Committee. Repeated deviations may trigger regulatory action.

---

## Troubleshooting

### ModuleNotFoundError: No module named 'openpyxl'

**Solution:**
```bash
pip install openpyxl
```

This library is required for reading Excel files (.xlsx format).

### FileNotFoundError: Data path not found

**Solution:**

Update the DATA_PATH variable in each notebook to match your local directory structure:

```python
# Windows
DATA_PATH = r'D:\hackathons\Uni\Data'

# Unix/Mac
DATA_PATH = '/path/to/Uni/Data'
```

### Kernel Died or Memory Error

**Solution:**

Reduce the number of studies analyzed simultaneously:

```python
# In the notebook, limit study processing
for study_folder in study_folders[:5]:  # Analyze only first 5 studies
    # ... analysis code
```

Alternatively, use the TypeScript implementation which is more memory-efficient:

```bash
cd ../
npx tsx src/scripts/test-data-only.ts
```

---

## Usage Tips

### For Presentations and Reporting

1. Run `comprehensive_analysis.ipynb` for complete metrics
2. Export visualizations: Right-click on charts → Save Image As
3. Use the risk dashboard section for executive summaries
4. Reference specific site metrics for detailed discussions

### For Development and Integration

1. Use the TypeScript implementation for faster processing:
   ```bash
   npx tsx src/scripts/test-data-only.ts
   ```
2. Outputs identical data in ~5 seconds vs. 15-20 minutes for notebooks
3. Ideal for automated pipelines and CI/CD integration
4. JSON output directly compatible with AI agents

### For Research and Deep Analysis

1. Run all three notebooks sequentially
2. Document insights and patterns in a separate analysis log
3. Compare metrics across multiple studies to identify trends
4. Modify analysis parameters to test different risk scoring models

---

## Sample Results

### Study 1 Analysis Output

```
Query Metrics:
  Total Queries: 574
  Aged 0-30 days: 476
  Aged 31-60 days: 68
  Aged 60+ days: 30
  
Signature Compliance:
  Total Signature Issues: 1167
  Broken Signatures: 800
  Compliance Rate: 31.5%
  
SDV Workload:
  Total Pages: 7351
  Pending Verification: 1200 pages
  Estimated CRA Hours: 100 hours
  
Risk Assessment:
  Overall Risk Score: 68.5/100 (HIGH RISK)
  Top Risk Site: Site 15 (102 queries)
  Sites Requiring Attention: 8
```

### Generated Recommendations

**Priority 1 - URGENT:**
- Site 15 requires immediate CRA intervention (102 open queries)
- Estimated resolution time: 17 hours

**Priority 2 - CRITICAL:**
- 800 broken signatures pose regulatory compliance risk
- Requires site coordinator training and system audit

**Priority 3 - HIGH:**
- 1200 pending SDV pages represent 60 hours of CRA workload
- Schedule dedicated monitoring visit within 2 weeks

---


## Checklist

### Before Starting

- [ ] Python 3.8 or higher installed
- [ ] Jupyter Notebook installed: `pip install jupyter`
- [ ] All dependencies installed: `pip install -r requirements.txt`
- [ ] Data path correctly configured in notebooks
- [ ] Access to Data/Study 1/EDC_Metrics.xlsx file

### After Completion

- [ ] Understand clinical trial terminology (queries, signatures, SDV, deviations)
- [ ] Know why EDC_Metrics serves as the master data source
- [ ] Can interpret site-level risk scores
- [ ] Can identify high-risk sites requiring intervention
- [ ] Have exported study_metrics.csv file
- [ ] Have generated comprehensive_agent_input.json for AI agents
- [ ] Understand how to prioritize CRA workload based on analysis

---

## Next Steps

After completing the analysis notebooks:

### 1. AI Agent Integration

Navigate to the AI agents implementation:
```bash
cd ../src/agents/
```

The `comprehensive_agent_input.json` file generated by the analysis is consumed by:
- Data Guardian Agent (data quality validation)
- Insight Analyst Agent (pattern detection)
- Predictor Agent (timeline forecasting)
- Clinical Coordinator Agent (task prioritization)

### 2. CDC System Integration

Explore the Change Data Capture system:
```bash
cd ../src/core/cdc/
```

The CDC system ingests data from multiple sources and provides real-time indexing.

### 3. Run Full System Demo

From the project root:
```bash
cd ../
npm run test:cdc          # Full CDC + Analytics + Agents
npm run demo:enhanced     # Enhanced multi-agent demo
```

### 4. Production Deployment

Refer to the main project documentation:
- [README.md](../README.md) - Project overview
- [TECHNICAL.md](../TECHNICAL.md) - Architecture details
- [IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md) - Deployment guide

---

**Last Updated:** January 2025  
**Part of:** TrialChain AI - AGENT ARENA Hackathon 2025  
**Maintained By:** Sandeep Gugulothu
