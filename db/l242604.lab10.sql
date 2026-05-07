

-- CREATE DATABASE
CREATE DATABASE SuperDogCarbonDB;
GO

USE SuperDogCarbonDB;
GO

CREATE TABLE Organization (
    organization_id INT PRIMARY KEY IDENTITY(1,1),
    organization_name VARCHAR(255) NOT NULL,
    industry_type VARCHAR(100),
    email VARCHAR(255),
    password VARCHAR(255)
);

CREATE TABLE Site (
    site_id INT PRIMARY KEY IDENTITY(1,1),
    organization_id INT NOT NULL,
    site_name VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    FOREIGN KEY (organization_id) REFERENCES Organization(organization_id)
);

CREATE TABLE Supplier (
    supplier_id INT PRIMARY KEY IDENTITY(1,1),
    supplier_name VARCHAR(255) NOT NULL,
    region VARCHAR(100)
);

CREATE TABLE Emission_Scope (
    scope_id INT PRIMARY KEY IDENTITY(1,1),
    scope_type VARCHAR(50) NOT NULL CHECK (scope_type IN ('Scope 1', 'Scope 2', 'Scope 3')),
    description TEXT
);

CREATE TABLE Emission_Source (
    source_id INT PRIMARY KEY IDENTITY(1,1),
    source_type VARCHAR(100) NOT NULL,
    unit_of_measure VARCHAR(50),
    default_emission_factor DECIMAL(10, 4)
);

CREATE TABLE Emission_Record (
    record_id INT PRIMARY KEY IDENTITY(1,1),
    site_id INT NOT NULL,
    supplier_id INT NOT NULL,
    scope_id INT NOT NULL,
    source_id INT NOT NULL,
    record_date DATE NOT NULL,
    quantity_used DECIMAL(12, 2) NOT NULL,
    emission_factor DECIMAL(10, 4) NOT NULL,
    calculated_emission AS (quantity_used * emission_factor) PERSISTED,
    FOREIGN KEY (site_id) REFERENCES Site(site_id),
    FOREIGN KEY (supplier_id) REFERENCES Supplier(supplier_id),
    FOREIGN KEY (scope_id) REFERENCES Emission_Scope(scope_id),
    FOREIGN KEY (source_id) REFERENCES Emission_Source(source_id)
);

CREATE TABLE Emission_Target (
    target_id INT PRIMARY KEY IDENTITY(1,1),
    organization_id INT NOT NULL,
    scope_id INT NOT NULL,
    year INT NOT NULL,
    emission_limit DECIMAL(12, 2) NOT NULL,
    FOREIGN KEY (organization_id) REFERENCES Organization(organization_id),
    FOREIGN KEY (scope_id) REFERENCES Emission_Scope(scope_id)
);

-- ============================================
-- INSERT DATA
-- ============================================

INSERT INTO Organization (organization_name, industry_type) VALUES
('EcoCorp Ltd.', 'Manufacturing'),
('GreenWare Inc.', 'Software'),
('UrbanPower Co.', 'Energy'),
('CleanFoods Ltd.', 'Food Processing'),
('TransportMax', 'Logistics'),
('SkyHigh Airlines', 'Aviation'),
('SmartHome Solutions', 'Electronics'),
('BuildBright', 'Construction'),
('TreeLine Apparel', 'Fashion'),
('AquaFlow Utilities', 'Water Management');

INSERT INTO Site (organization_id, site_name, location) VALUES
(1, 'EcoCorp HQ', 'New York'),
(1, 'EcoCorp Plant A', 'New Jersey'),
(2, 'GreenWare Hub', 'San Francisco'),
(3, 'UrbanPower Plant 1', 'Texas'),
(4, 'CleanFoods Factory', 'Chicago'),
(5, 'TransportMax Warehouse', 'Detroit'),
(6, 'SkyHigh Terminal', 'Atlanta'),
(7, 'SmartHome Factory', 'Seattle'),
(8, 'BuildBright Site A', 'Houston'),
(9, 'TreeLine Studio', 'Los Angeles');

INSERT INTO Supplier (supplier_name, region) VALUES
('PowerGrid Inc.', 'North America'),
('BioFuel Systems', 'Europe'),
('ClearEnergy', 'Asia'),
('FreshWater Corp.', 'North America'),
('GreenTransport Ltd.', 'Europe'),
('RecyclePro', 'North America'),
('SolarPeak', 'Asia'),
('CarbonNeutral Freight', 'South America'),
('EcoDeliveries', 'Africa'),
('WindFlow Partners', 'Oceania');

INSERT INTO Emission_Scope (scope_type, description) VALUES
('Scope 1', 'Direct emissions from owned or controlled sources'),
('Scope 2', 'Indirect emissions from the generation of purchased electricity'),
('Scope 3', 'Other indirect emissions such as those from supply chains');

INSERT INTO Emission_Source (source_type, unit_of_measure, default_emission_factor) VALUES
('Diesel Fuel', 'liters', 2.68),
('Electricity', 'kWh', 0.5),
('Natural Gas', 'cubic meters', 1.9),
('Air Travel', 'passenger-km', 0.18),
('Freight Shipping', 'ton-km', 0.1),
('Office Equipment', 'unit', 12.5),
('Refrigerant Leak', 'kg', 1430),
('Food Waste', 'kg', 4.0),
('Employee Commute', 'km', 0.12),
('Water Usage', 'cubic meters', 0.5);

INSERT INTO Emission_Record (site_id, supplier_id, scope_id, source_id, record_date, quantity_used, emission_factor) VALUES
(1, 1, 2, 2, '2024-01-15', 10000, 0.5),
(2, 2, 1, 1, '2024-01-20', 5000, 2.68),
(3, 3, 3, 9, '2024-02-01', 2000, 0.12),
(4, 4, 2, 2, '2024-02-10', 8000, 0.5),
(5, 5, 3, 5, '2024-03-05', 12000, 0.1),
(6, 6, 1, 4, '2024-03-10', 1500, 0.18),
(7, 7, 1, 3, '2024-03-20', 3000, 1.9),
(8, 8, 3, 6, '2024-04-01', 100, 12.5),
(9, 9, 3, 8, '2024-04-10', 2500, 4.0),
(10, 10, 1, 7, '2024-04-15', 50, 1430);

INSERT INTO Emission_Target (organization_id, scope_id, year, emission_limit) VALUES
(1, 1, 2025, 25000),
(2, 2, 2025, 15000),
(3, 3, 2025, 10000),
(4, 1, 2025, 5000),
(5, 3, 2025, 12000),
(6, 1, 2025, 8000),
(7, 2, 2025, 6000),
(8, 3, 2025, 10000),
(9, 2, 2025, 9000),
(10, 1, 2025, 3000);


-- QUERY 1: Top Polluting Sites

SELECT site_name, organization_name, total_emissions
FROM (
    SELECT 
        s.site_name,
        o.organization_name,
        SUM(er.calculated_emission) AS total_emissions,
        RANK() OVER (ORDER BY SUM(er.calculated_emission) DESC) as rnk
    FROM Emission_Record er
    JOIN Site s ON er.site_id = s.site_id
    JOIN Organization o ON s.organization_id = o.organization_id
    GROUP BY s.site_id, s.site_name, o.organization_name
) t
WHERE rnk = 1;
GO

-- QUERY 2: Year over Year with Running Total

SELECT 
    o.organization_name,
    es.scope_type,
    YEAR(er.record_date) AS emission_year,
    SUM(er.calculated_emission) AS yearly_total,
    SUM(SUM(er.calculated_emission)) OVER (
        PARTITION BY o.organization_id, es.scope_id 
        ORDER BY YEAR(er.record_date)
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS running_total
FROM Emission_Record er
JOIN Site s ON er.site_id = s.site_id
JOIN Organization o ON s.organization_id = o.organization_id
JOIN Emission_Scope es ON er.scope_id = es.scope_id
GROUP BY o.organization_id, o.organization_name, es.scope_id, es.scope_type, YEAR(er.record_date)
ORDER BY o.organization_name, es.scope_type, emission_year;
GO


-- QUERY 3: Organizations Exceeding Targets

SELECT 
    o.organization_name,
    et.year,
    es.scope_type,
    et.emission_limit,
    yearly_actual,
    CASE 
        WHEN yearly_actual > et.emission_limit THEN 'Exceeded'
        ELSE 'Within Limit'
    END AS status
FROM Emission_Target et
JOIN Organization o ON et.organization_id = o.organization_id
JOIN Emission_Scope es ON et.scope_id = es.scope_id
JOIN (
    SELECT 
        s.organization_id,
        er.scope_id,
        YEAR(er.record_date) AS year,
        SUM(er.calculated_emission) AS yearly_actual
    FROM Emission_Record er
    JOIN Site s ON er.site_id = s.site_id
    GROUP BY s.organization_id, er.scope_id, YEAR(er.record_date)
) actual ON actual.organization_id = o.organization_id 
    AND actual.scope_id = et.scope_id 
    AND actual.year = et.year
WHERE yearly_actual > et.emission_limit;
GO

-- QUERY 4: Concatenated Sources per Site

SELECT 
    s.site_name,
    STRING_AGG(est.source_type, ', ') WITHIN GROUP (ORDER BY est.source_type) AS emission_sources_used
FROM Emission_Record er
JOIN Site s ON er.site_id = s.site_id
JOIN Emission_Source est ON er.source_id = est.source_id
GROUP BY s.site_id, s.site_name
ORDER BY s.site_name;
GO


-- QUERY 5: Emission Change using LAG

SELECT 
    s.site_name,
    er.record_date,
    er.calculated_emission AS current_emission,
    LAG(er.calculated_emission, 1, 0) OVER (PARTITION BY s.site_id ORDER BY er.record_date) AS previous_emission,
    er.calculated_emission - LAG(er.calculated_emission, 1, 0) OVER (PARTITION BY s.site_id ORDER BY er.record_date) AS change_amount,
    CASE 
        WHEN er.calculated_emission > LAG(er.calculated_emission, 1, 0) OVER (PARTITION BY s.site_id ORDER BY er.record_date) THEN 'Increased'
        WHEN er.calculated_emission < LAG(er.calculated_emission, 1, 0) OVER (PARTITION BY s.site_id ORDER BY er.record_date) THEN 'Decreased'
        ELSE 'No Change'
    END AS trend
FROM Emission_Record er
JOIN Site s ON er.site_id = s.site_id
ORDER BY s.site_name, er.record_date;
GO

-- QUERY 6: First Recorded Emission per Site

SELECT DISTINCT
    s.site_name,
    FIRST_VALUE(er.record_date) OVER (PARTITION BY s.site_id ORDER BY er.record_date ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS first_emission_date,
    FIRST_VALUE(er.calculated_emission) OVER (PARTITION BY s.site_id ORDER BY er.record_date ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS first_emission_value
FROM Emission_Record er
JOIN Site s ON er.site_id = s.site_id
ORDER BY s.site_name;
GO


-- PIE CHART QUERY: Last Month Emissions by Source

SELECT 
    est.source_type,
    SUM(er.calculated_emission) AS total_emissions
FROM Emission_Record er
JOIN Emission_Source est ON er.source_id = est.source_id
WHERE er.record_date >= DATEADD(MONTH, -1, GETDATE())
GROUP BY est.source_type
ORDER BY total_emissions DESC;
GO