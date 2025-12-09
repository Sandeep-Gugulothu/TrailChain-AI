/**
 * Pre-load multiple studies into cache
 */

import * as dotenv from 'dotenv';
dotenv.config();

import { ingestStudyData } from '../core/cdc/ingestion';

async function main() {
  const studiesToLoad = ['1', '2', '4', '5'];
  
  console.log(`\n🚀 Pre-loading ${studiesToLoad.length} studies...\n`);
  
  for (const studyId of studiesToLoad) {
    console.log(`Loading Study ${studyId}...`);
    const start = Date.now();
    const cdc = await ingestStudyData(studyId);
    const duration = ((Date.now() - start) / 1000).toFixed(1);
    console.log(`✓ Study ${studyId}: ${cdc.metadata.total_records.toLocaleString()} records (${duration}s)\n`);
  }
  
  console.log(`✅ All studies loaded!\n`);
}

main().catch(console.error);
