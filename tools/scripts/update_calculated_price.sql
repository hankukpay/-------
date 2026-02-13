DROP TABLE IF EXISTS random_price;

CREATE TEMP TABLE random_price AS
WITH cte AS (
    SELECT
        t1.code,
        t1.id AS product_id,
        t1.amount,
        (35 + RANDOM() * 14) AS random_percentage
    FROM product t1
),
     calculated AS (
         SELECT
             code,
             product_id,
             amount,
             random_percentage,
             ROUND(
                     CAST(amount / (1 - (random_percentage / 100)) AS INTEGER),
                     CASE WHEN amount <= 10000 THEN -2 ELSE -3 END
             ) AS initial_cost_price
         FROM cte
     ),
     adjusted AS (
         SELECT
             code,
             product_id,
             amount,
             random_percentage,
             initial_cost_price,
             (1 - amount / initial_cost_price) * 100 AS initial_percentage,
             CASE
                 WHEN (1 - amount / initial_cost_price) * 100 < 35.0 THEN CASE WHEN amount <= 10000 THEN 100 ELSE 1000 END
                 WHEN (1 - amount / initial_cost_price) * 100 > 49.0 THEN CASE WHEN amount <= 10000 THEN -100 ELSE -1000 END
                 ELSE 0
                 END AS adjustment
         FROM calculated
     ),
     final AS (
         SELECT
             code,
             product_id,
             amount,
             initial_cost_price + adjustment AS cost_price,
             (1 - amount / (initial_cost_price + adjustment)) * 100 AS percentage
         FROM adjusted
     )
SELECT * FROM final
ORDER BY product_id;

SELECT * FROM random_price where percentage < 35.0 OR percentage > 49.0;

INSERT INTO product_calculated_price (code, calculated_price, sale_price, percentage)
SELECT
    t1.code,
    t1.cost_price,
    t1.amount,
    t1.percentage
FROM random_price t1
ON CONFLICT (code) DO UPDATE
    SET
        calculated_price = EXCLUDED.calculated_price,
        percentage = EXCLUDED.percentage,
        sale_price = EXCLUDED.sale_price
WHERE product_calculated_price.sale_price != EXCLUDED.sale_price;
