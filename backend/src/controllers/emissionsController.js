const { getPool } = require('../config/db');

// GET /api/emissions/pie-chart
// Returns total emissions per source for the previous month
async function getPieChartData(req, res) {
  try {
    const pool = await getPool();

    const result = await pool.request().query(`
      SELECT 
        est.source_type,
        SUM(er.calculated_emission) AS total_emissions
      FROM Emission_Record er
      JOIN Emission_Source est ON er.source_id = est.source_id
      WHERE er.record_date >= DATEADD(MONTH, -1, GETDATE())
      GROUP BY est.source_type
      ORDER BY total_emissions DESC
    `);

    return res.status(200).json({ data: result.recordset });
  } catch (err) {
    console.error('Pie chart query error:', err);
    return res.status(500).json({ message: 'Internal server error.' });
  }
}

module.exports = { getPieChartData };
