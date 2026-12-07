# REE GIS & Laboratory Integration Standard
**Status:** interface specification; no GIS or laboratory/LIMS provider is connected.

## GIS layers
Project/tenure boundaries; geology/lithology/structures; sampling and drill locations; environmental baselines; infrastructure/access; community-use areas; permits and exclusion zones.

Store original CRS, transformation history, metadata, source, date, accuracy and custodian. Restrict sensitive coordinates; keep authoritative land and permit records separate from interpreted geology. Use versioned GeoJSON/GeoPackage or approved GIS formats.

## Assay chain of custody
Unique sample ID, project, sample type, coordinates, collector/date/seal; dispatch manifest and lab receipt; lab accreditation and scope; method, detection limits, units and certificate ID; blanks, CRMs, duplicates and umpire assays; original certificate hash and reviewer sign-off.

Only an authorized technical reviewer may approve verification after QA/QC. Uploading a certificate does not by itself validate an assay or resource statement.
