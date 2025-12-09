/**
 * Canonical Data Context (CDC) Schema
 * Single source of truth for all clinical trial data
 */

export interface CDCRecord {
  subject_id?: string;
  site_id: string;
  visit_id?: string;
  visit_date?: Date;
  visit_window_status?: 'on-time' | 'delayed' | 'missing';
  page_id?: string;
  page_missing_flag?: boolean;
  query_id?: string;
  query_status?: 'open' | 'closed' | 'pending';
  query_owner?: 'site' | 'cra';
  query_created_date?: Date;
  query_age_days?: number;
  signature_id?: string;
  signature_status?: 'signed' | 'broken' | 'never_signed' | 'pending';
  signature_date?: Date;
  signature_role?: string;
  signature_days_pending?: number;
  sdv_record_id?: string;
  sdv_status?: 'verified' | 'requires_verification' | 'pending';
  sdv_required_pages?: number;
  sae_id?: string;
  sae_severity?: string;
  sae_coded?: boolean;
  sae_coding_mismatch_flag?: boolean;
  meddra_term?: string;
  whodd_term?: string;
  deviation_id?: string;
  deviation_type?: string;
  deviation_status?: 'confirmed' | 'proposed';
  deviation_root_cause?: string;
  record_source_file: string;
  record_source_sheet: string;
  row_ref: number;
}

export interface CDCIndex {
  by_site: Map<string, CDCRecord[]>;
  by_subject: Map<string, CDCRecord[]>;
  queries_by_age_bucket: { '0-30': CDCRecord[]; '31-60': CDCRecord[]; '60+': CDCRecord[] };
  queries_by_owner: { site: CDCRecord[]; cra: CDCRecord[] };
  unresolved_saes_by_site: Map<string, CDCRecord[]>;
  coding_mismatches: CDCRecord[];
  missing_pages_by_site: Map<string, CDCRecord[]>;
  broken_signatures_by_site: Map<string, CDCRecord[]>;
  sdv_backlog_by_site: Map<string, CDCRecord[]>;
  deviations_by_site: Map<string, CDCRecord[]>;
}

export interface CDCMetadata {
  run_id: string;
  study_id: string;
  ingest_timestamp: Date;
  total_records: number;
  files_processed: string[];
  data_quality_score: number;
  warnings: string[];
}

export class CanonicalDataContext {
  records: CDCRecord[] = [];
  indexes: CDCIndex;
  metadata: CDCMetadata;
  
  constructor(metadata: CDCMetadata) {
    this.metadata = metadata;
    this.indexes = {
      by_site: new Map(),
      by_subject: new Map(),
      queries_by_age_bucket: { '0-30': [], '31-60': [], '60+': [] },
      queries_by_owner: { site: [], cra: [] },
      unresolved_saes_by_site: new Map(),
      coding_mismatches: [],
      missing_pages_by_site: new Map(),
      broken_signatures_by_site: new Map(),
      sdv_backlog_by_site: new Map(),
      deviations_by_site: new Map()
    };
  }
  
  addRecord(record: CDCRecord): void {
    this.records.push(record);
    
    if (!this.indexes.by_site.has(record.site_id)) {
      this.indexes.by_site.set(record.site_id, []);
    }
    this.indexes.by_site.get(record.site_id)!.push(record);
    
    if (record.subject_id) {
      if (!this.indexes.by_subject.has(record.subject_id)) {
        this.indexes.by_subject.set(record.subject_id, []);
      }
      this.indexes.by_subject.get(record.subject_id)!.push(record);
    }
    
    if (record.query_id && record.query_age_days !== undefined) {
      const bucket = record.query_age_days <= 30 ? '0-30' : record.query_age_days <= 60 ? '31-60' : '60+';
      this.indexes.queries_by_age_bucket[bucket].push(record);
      if (record.query_owner) this.indexes.queries_by_owner[record.query_owner].push(record);
    }
    
    if (record.sae_id && record.sae_coding_mismatch_flag) {
      this.indexes.coding_mismatches.push(record);
      if (!this.indexes.unresolved_saes_by_site.has(record.site_id)) {
        this.indexes.unresolved_saes_by_site.set(record.site_id, []);
      }
      this.indexes.unresolved_saes_by_site.get(record.site_id)!.push(record);
    }
    
    if (record.page_missing_flag) {
      if (!this.indexes.missing_pages_by_site.has(record.site_id)) {
        this.indexes.missing_pages_by_site.set(record.site_id, []);
      }
      this.indexes.missing_pages_by_site.get(record.site_id)!.push(record);
    }
    
    if (record.signature_status === 'broken') {
      if (!this.indexes.broken_signatures_by_site.has(record.site_id)) {
        this.indexes.broken_signatures_by_site.set(record.site_id, []);
      }
      this.indexes.broken_signatures_by_site.get(record.site_id)!.push(record);
    }
    
    if (record.sdv_status === 'requires_verification') {
      if (!this.indexes.sdv_backlog_by_site.has(record.site_id)) {
        this.indexes.sdv_backlog_by_site.set(record.site_id, []);
      }
      this.indexes.sdv_backlog_by_site.get(record.site_id)!.push(record);
    }
    
    if (record.deviation_id) {
      if (!this.indexes.deviations_by_site.has(record.site_id)) {
        this.indexes.deviations_by_site.set(record.site_id, []);
      }
      this.indexes.deviations_by_site.get(record.site_id)!.push(record);
    }
  }
  
  lookup(query: Partial<CDCRecord>): CDCRecord[] {
    let results = this.records;
    if (query.site_id) results = this.indexes.by_site.get(query.site_id) || [];
    if (query.subject_id) results = results.filter(r => r.subject_id === query.subject_id);
    if (query.query_status) results = results.filter(r => r.query_status === query.query_status);
    if (query.sdv_status) results = results.filter(r => r.sdv_status === query.sdv_status);
    return results;
  }
  
  getSiteRiskProfile(siteId: string) {
    const siteRecords = this.indexes.by_site.get(siteId) || [];
    const queries = siteRecords.filter(r => r.query_id);
    const signatures = siteRecords.filter(r => r.signature_id);
    const sdv = siteRecords.filter(r => r.sdv_record_id);
    const deviations = this.indexes.deviations_by_site.get(siteId) || [];
    
    return {
      site_id: siteId,
      total_records: siteRecords.length,
      open_queries: queries.filter(r => r.query_status === 'open').length,
      aged_queries: queries.filter(r => (r.query_age_days || 0) > 30).length,
      broken_signatures: signatures.filter(r => r.signature_status === 'broken').length,
      sdv_backlog: sdv.filter(r => r.sdv_status === 'requires_verification').length,
      protocol_deviations: deviations.length,
      provenance: siteRecords.map(r => ({ file: r.record_source_file, sheet: r.record_source_sheet, row: r.row_ref }))
    };
  }
}
