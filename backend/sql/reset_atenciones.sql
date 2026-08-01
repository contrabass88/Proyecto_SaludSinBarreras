-- Reemplaza las atenciones mock por siete registros de demostracion.
-- Ejecutar con ON_ERROR_STOP para que cualquier error cancele la transaccion.

BEGIN;

DELETE FROM atenciones;

INSERT INTO atenciones (
    id,
    paciente_id,
    profesional_id,
    centro_salud_id,
    usuario_registro_id,
    fecha_hora,
    motivo_consulta,
    diagnostico,
    indicaciones,
    estado
)
VALUES
    (
        'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1',
        'cccccccc-cccc-4ccc-8ccc-ccccccccccc3',
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',
        '22222222-2222-4222-8222-222222222222',
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3',
        '2026-07-24 09:00:00-03',
        'CONSULTA CARDIOLOGICA',
        'Hipertension arterial en seguimiento',
        'Control domiciliario de presion y seguimiento en 30 dias',
        'cerrada'
    ),
    (
        'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2',
        'cccccccc-cccc-4ccc-8ccc-ccccccccccc1',
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
        '11111111-1111-4111-8111-111111111111',
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
        '2026-07-24 10:00:00-03',
        'CONSULTA CLINICA MEDICA',
        'Infeccion viral de vias aereas superiores',
        'Hidratacion, reposo y control ante signos de alarma',
        'cerrada'
    ),
    (
        'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee3',
        'cccccccc-cccc-4ccc-8ccc-ccccccccccc4',
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',
        '22222222-2222-4222-8222-222222222222',
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3',
        '2026-07-25 09:00:00-03',
        'CONSULTA GINECOLOGICA',
        'Control ginecologico preventivo',
        'Solicitar estudios preventivos y control anual',
        'cerrada'
    ),
    (
        'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee4',
        'cccccccc-cccc-4ccc-8ccc-ccccccccccc2',
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
        '11111111-1111-4111-8111-111111111111',
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
        '2026-07-25 10:00:00-03',
        'CONSULTA MEDICINA GENERAL',
        'Cefalea tensional',
        'Hidratacion, descanso y reevaluacion si persisten los sintomas',
        'cerrada'
    ),
    (
        'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee5',
        'cccccccc-cccc-4ccc-8ccc-ccccccccccc4',
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',
        '22222222-2222-4222-8222-222222222222',
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3',
        '2026-07-28 09:00:00-03',
        'CONSULTA OBSTETRICA',
        'Embarazo de 20 semanas sin signos de alarma',
        'Continuar controles obstetricos programados',
        'cerrada'
    ),
    (
        'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee6',
        'cccccccc-cccc-4ccc-8ccc-ccccccccccc4',
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2',
        '22222222-2222-4222-8222-222222222222',
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3',
        '2026-07-29 09:00:00-03',
        'CONTROL PRENATAL',
        'Control prenatal de evolucion normal',
        'Continuar suplementacion y control segun cronograma',
        'cerrada'
    ),
    (
        'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee7',
        'cccccccc-cccc-4ccc-8ccc-ccccccccccc2',
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1',
        '11111111-1111-4111-8111-111111111111',
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2',
        '2026-07-30 10:00:00-03',
        'INTERCONSULTA CON OBSTETRICIA',
        'Requiere evaluacion por equipo de obstetricia',
        'Coordinar interconsulta y registrar devolucion del especialista',
        'cerrada'
    );

COMMIT;

SELECT
    id,
    fecha_hora,
    motivo_consulta,
    estado
FROM atenciones
ORDER BY fecha_hora;
