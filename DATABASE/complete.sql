--
-- PostgreSQL database dump
--

-- Dumped from database version 16.9
-- Dumped by pg_dump version 16.5

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: conversion_rates; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.conversion_rates (
    id integer NOT NULL,
    user_id integer NOT NULL,
    tasso_risposta_chiamate_perc numeric(5,2) DEFAULT '0'::numeric NOT NULL,
    tasso_conversione_lead_appuntamento_perc numeric(5,2) DEFAULT '0'::numeric NOT NULL,
    tasso_presentazione_appuntamenti_perc numeric(5,2) DEFAULT '0'::numeric NOT NULL,
    tasso_presentazione_demo_perc numeric(5,2) DEFAULT '0'::numeric NOT NULL,
    tasso_conversione_chiamata_appuntamento_perc numeric(5,2) DEFAULT '0'::numeric NOT NULL,
    tasso_conversione_appuntamento_demo_perc numeric(5,2) DEFAULT '0'::numeric NOT NULL,
    tasso_chiusura_demo_perc numeric(5,2) DEFAULT '0'::numeric NOT NULL,
    valore_medio_chiusura numeric(10,2) DEFAULT '0'::numeric NOT NULL,
    periodo_calcolo text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.conversion_rates OWNER TO neondb_owner;

--
-- Name: conversion_rates_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.conversion_rates_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.conversion_rates_id_seq OWNER TO neondb_owner;

--
-- Name: conversion_rates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.conversion_rates_id_seq OWNED BY public.conversion_rates.id;


--
-- Name: custom_views; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.custom_views (
    id integer NOT NULL,
    user_id integer NOT NULL,
    name text NOT NULL,
    description text,
    filters jsonb NOT NULL,
    is_default boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.custom_views OWNER TO neondb_owner;

--
-- Name: custom_views_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.custom_views_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.custom_views_id_seq OWNER TO neondb_owner;

--
-- Name: custom_views_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.custom_views_id_seq OWNED BY public.custom_views.id;


--
-- Name: daily_activities; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.daily_activities (
    id integer NOT NULL,
    user_id integer NOT NULL,
    data_attivita date NOT NULL,
    nome_commerciale text NOT NULL,
    numero_chiamate_effettuate integer DEFAULT 0 NOT NULL,
    numero_risposte_ottenute integer DEFAULT 0 NOT NULL,
    numero_lead_contattati integer DEFAULT 0 NOT NULL,
    appuntamenti_fissati_oggi integer DEFAULT 0 NOT NULL,
    appuntamenti_previsti_per_oggi integer DEFAULT 0 NOT NULL,
    appuntamenti_completati_oggi integer DEFAULT 0 NOT NULL,
    appuntamenti_riprogrammati_oggi integer DEFAULT 0 NOT NULL,
    demo_fissate_oggi integer DEFAULT 0 NOT NULL,
    demo_previste_per_oggi integer DEFAULT 0 NOT NULL,
    demo_completate_oggi integer DEFAULT 0 NOT NULL,
    demo_riprogrammate_oggi integer DEFAULT 0 NOT NULL,
    chiusure_effettuate_oggi integer DEFAULT 0 NOT NULL,
    valore_totale_chiusure_oggi numeric(10,2) DEFAULT '0'::numeric NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    minuti_totali_in_chiamata_oggi integer DEFAULT 0 NOT NULL
);


ALTER TABLE public.daily_activities OWNER TO neondb_owner;

--
-- Name: daily_activities_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.daily_activities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.daily_activities_id_seq OWNER TO neondb_owner;

--
-- Name: daily_activities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.daily_activities_id_seq OWNED BY public.daily_activities.id;


--
-- Name: daily_activity_logs; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.daily_activity_logs (
    id integer NOT NULL,
    user_id integer NOT NULL,
    lead_id integer NOT NULL,
    working_date date NOT NULL,
    lead_name text NOT NULL,
    action_type text NOT NULL,
    action_description text NOT NULL,
    previous_status text,
    new_status text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.daily_activity_logs OWNER TO neondb_owner;

--
-- Name: daily_activity_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.daily_activity_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.daily_activity_logs_id_seq OWNER TO neondb_owner;

--
-- Name: daily_activity_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.daily_activity_logs_id_seq OWNED BY public.daily_activity_logs.id;


--
-- Name: daily_goals; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.daily_goals (
    id integer NOT NULL,
    user_id integer NOT NULL,
    obiettivo_chiamate integer DEFAULT 0 NOT NULL,
    obiettivo_appuntamenti integer DEFAULT 0 NOT NULL,
    obiettivo_demo integer DEFAULT 0 NOT NULL,
    obiettivo_chiusure integer DEFAULT 0 NOT NULL,
    obiettivo_valore_chiusure numeric(10,2) DEFAULT '0'::numeric NOT NULL,
    obiettivo_chiamate_mensile integer DEFAULT 0,
    obiettivo_appuntamenti_mensile integer DEFAULT 0,
    obiettivo_demo_mensile integer DEFAULT 0,
    obiettivo_chiusure_mensile integer DEFAULT 0,
    obiettivo_valore_chiusure_mensile numeric(10,2) DEFAULT '0'::numeric,
    obiettivo_chiamate_annuale integer DEFAULT 0,
    obiettivo_appuntamenti_annuale integer DEFAULT 0,
    obiettivo_demo_annuale integer DEFAULT 0,
    obiettivo_chiusure_annuale integer DEFAULT 0,
    obiettivo_valore_chiusure_annuale numeric(10,2) DEFAULT '0'::numeric,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.daily_goals OWNER TO neondb_owner;

--
-- Name: daily_goals_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.daily_goals_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.daily_goals_id_seq OWNER TO neondb_owner;

--
-- Name: daily_goals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.daily_goals_id_seq OWNED BY public.daily_goals.id;


--
-- Name: lead_notes; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.lead_notes (
    id integer NOT NULL,
    lead_id integer NOT NULL,
    type text NOT NULL,
    content text NOT NULL,
    call_answered boolean,
    appointment_booked boolean,
    created_at timestamp without time zone DEFAULT now(),
    opportunity_status text,
    scheduled_date timestamp without time zone,
    completed_date timestamp without time zone,
    priority text DEFAULT 'medium'::text,
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.lead_notes OWNER TO neondb_owner;

--
-- Name: lead_notes_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.lead_notes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.lead_notes_id_seq OWNER TO neondb_owner;

--
-- Name: lead_notes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.lead_notes_id_seq OWNED BY public.lead_notes.id;


--
-- Name: leads; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.leads (
    id integer NOT NULL,
    name text NOT NULL,
    phone text,
    email text,
    website text,
    address text,
    instagram text,
    facebook text,
    category text,
    review text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.leads OWNER TO neondb_owner;

--
-- Name: leads_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.leads_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.leads_id_seq OWNER TO neondb_owner;

--
-- Name: leads_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.leads_id_seq OWNED BY public.leads.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.users (
    id integer NOT NULL,
    username text NOT NULL,
    password text NOT NULL,
    nome_commerciale text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.users OWNER TO neondb_owner;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: neondb_owner
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO neondb_owner;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: neondb_owner
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: conversion_rates id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.conversion_rates ALTER COLUMN id SET DEFAULT nextval('public.conversion_rates_id_seq'::regclass);


--
-- Name: custom_views id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.custom_views ALTER COLUMN id SET DEFAULT nextval('public.custom_views_id_seq'::regclass);


--
-- Name: daily_activities id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.daily_activities ALTER COLUMN id SET DEFAULT nextval('public.daily_activities_id_seq'::regclass);


--
-- Name: daily_activity_logs id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.daily_activity_logs ALTER COLUMN id SET DEFAULT nextval('public.daily_activity_logs_id_seq'::regclass);


--
-- Name: daily_goals id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.daily_goals ALTER COLUMN id SET DEFAULT nextval('public.daily_goals_id_seq'::regclass);


--
-- Name: lead_notes id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.lead_notes ALTER COLUMN id SET DEFAULT nextval('public.lead_notes_id_seq'::regclass);


--
-- Name: leads id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.leads ALTER COLUMN id SET DEFAULT nextval('public.leads_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: conversion_rates; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.conversion_rates (id, user_id, tasso_risposta_chiamate_perc, tasso_conversione_lead_appuntamento_perc, tasso_presentazione_appuntamenti_perc, tasso_presentazione_demo_perc, tasso_conversione_chiamata_appuntamento_perc, tasso_conversione_appuntamento_demo_perc, tasso_chiusura_demo_perc, valore_medio_chiusura, periodo_calcolo, created_at) FROM stdin;
1	1	25.00	20.00	80.00	90.00	20.00	50.00	60.00	3333.33	daily	2025-06-16 08:50:54.562333
\.


--
-- Data for Name: custom_views; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.custom_views (id, user_id, name, description, filters, is_default, created_at, updated_at) FROM stdin;
15	1	Da chiamare	Da chiamare	{"callCountValue": "1", "callCountOperator": "less_than"}	f	2025-06-17 13:16:50.316181	2025-06-17 13:16:50.316181
\.


--
-- Data for Name: daily_activities; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.daily_activities (id, user_id, data_attivita, nome_commerciale, numero_chiamate_effettuate, numero_risposte_ottenute, numero_lead_contattati, appuntamenti_fissati_oggi, appuntamenti_previsti_per_oggi, appuntamenti_completati_oggi, appuntamenti_riprogrammati_oggi, demo_fissate_oggi, demo_previste_per_oggi, demo_completate_oggi, demo_riprogrammate_oggi, chiusure_effettuate_oggi, valore_totale_chiusure_oggi, created_at, minuti_totali_in_chiamata_oggi) FROM stdin;
1	1	2025-05-29	Alessio	28	19	27	5	1	0	0	0	1	0	0	0	0.00	2025-06-16 08:50:54.62068	0
2	1	2025-05-26	Alessio	31	17	36	4	0	0	0	0	0	0	0	0	0.00	2025-06-16 08:50:54.667598	0
3	1	2025-05-27	Alessio	42	25	36	2	3	0	1	0	0	0	0	0	0.00	2025-06-16 08:50:54.71093	0
4	1	2025-05-28	Alessio	43	28	36	1	3	3	0	2	0	0	0	0	0.00	2025-06-16 08:50:54.753702	0
5	1	2025-05-30	Alessio	25	14	23	3	4	2	0	1	1	0	1	0	0.00	2025-06-16 08:50:54.796601	0
6	1	2025-06-02	Alessio	10	7	7	0	0	0	0	0	0	0	0	0	0.00	2025-06-16 08:50:54.839583	0
8	1	2025-06-03	Alessio	33	18	25	5	6	2	3	3	1	1	0	0	0.00	2025-06-16 08:50:54.925964	0
9	1	2025-05-31	Alessio	1	1	1	0	0	0	0	0	1	1	0	0	0.00	2025-06-16 08:50:54.969225	0
10	1	2025-06-05	Marco Rossi	2	1	2	0	2	1	0	0	1	1	0	0	0.00	2025-06-16 08:50:55.01209	0
7	1	2025-06-04	Alessio	26	10	22	2	4	1	1	0	1	0	0	0	0.00	2025-06-16 08:50:54.882586	70
12	1	2025-06-10	Marco Rossi	33	24	31	2	0	0	0	0	0	0	0	0	0.00	2025-06-16 08:57:12.659368	72
11	1	2025-06-09	Marco Rossi	0	0	0	0	0	0	0	0	0	0	0	0	0.00	2025-06-16 08:56:38.074835	0
13	1	2025-06-11	Alessio	47	35	43	3	2	1	0	1	0	0	0	0	0.00	2025-06-16 08:58:13.060096	0
14	1	2025-06-12	Marco Rossi	10	5	6	1	3	1	1	1	0	0	0	0	0.00	2025-06-16 08:58:49.244787	0
15	1	2025-06-13	Marco Rossi	10	5	6	0	1	1	0	2	2	1	0	0	0.00	2025-06-16 08:59:34.635836	130
16	1	2025-06-14	Marco Rossi	1	1	1	0	0	0	0	0	1	0	1	0	0.00	2025-06-16 08:59:48.630049	0
17	1	2025-06-16	Marco Rossi	1	1	1	0	0	0	0	0	2	0	1	0	0.00	2025-06-16 09:00:45.704266	0
18	1	2025-06-17	Alessio	4	2	2	0	0	0	0	1	2	1	0	0	0.00	2025-06-16 09:08:22.44064	85
19	1	2025-06-20	Marco Rossi	0	0	0	0	0	0	0	0	1	0	0	0	0.00	2025-06-20 14:35:47.82073	0
\.


--
-- Data for Name: daily_activity_logs; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.daily_activity_logs (id, user_id, lead_id, working_date, lead_name, action_type, action_description, previous_status, new_status, created_at) FROM stdin;
\.


--
-- Data for Name: daily_goals; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.daily_goals (id, user_id, obiettivo_chiamate, obiettivo_appuntamenti, obiettivo_demo, obiettivo_chiusure, obiettivo_valore_chiusure, obiettivo_chiamate_mensile, obiettivo_appuntamenti_mensile, obiettivo_demo_mensile, obiettivo_chiusure_mensile, obiettivo_valore_chiusure_mensile, obiettivo_chiamate_annuale, obiettivo_appuntamenti_annuale, obiettivo_demo_annuale, obiettivo_chiusure_annuale, obiettivo_valore_chiusure_annuale, created_at, updated_at) FROM stdin;
1	1	100	6	2	1	1000.00	2000	200	100	7	7000.00	13000	2600	1300	780	85000.00	2025-06-16 08:50:55.05598	2025-06-16 08:50:55.05598
\.


--
-- Data for Name: lead_notes; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.lead_notes (id, lead_id, type, content, call_answered, appointment_booked, created_at, opportunity_status, scheduled_date, completed_date, priority, updated_at) FROM stdin;
\.


--
-- Data for Name: leads; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.leads (id, name, phone, email, website, address, instagram, facebook, category, review, created_at) FROM stdin;
35	Agorà ristorante pizzeria	393 951 0218	\N	\N	Via Mario Giurba, 29,98123 Messina ME	\N	\N	Ristorante;Ristorante italiano;Pizzeria	347	2025-06-17 13:15:36.016556
36	Secondo Tempo City Drink & Food	393 330 7140	info@secondotempo.eu	https://secondotempo.eu/	Via T. Cannizzaro, 120,98122 Messina ME	https://www.instagram.com/secondo.tempo	https://www.facebook.com/secondotempome	Ristorante;Ristorante italiano;Pub;Ristorante siciliano	118	2025-06-17 13:15:36.016556
37	Ristorante Secondo Tempo Drink & Food	393 330 7140	info@secondotempo.eu	https://secondotempo.eu/	V. Consolare Pompea, 249,98168 Messina ME	https://www.instagram.com/secondo.tempo	https://www.facebook.com/secondotempome	Ristorante	113	2025-06-17 13:15:36.016556
38	Ristorante Mashalai	393 330 6374	\N	\N	Via dei Verdi, 19,98122 Messina ME	\N	\N	Ristorante;Ristorante italiano;Ristorante di pesce	72	2025-06-17 13:15:36.016556
39	Aalto Banqueting di Banqueting & Catering	393 108 5101	\N	\N	Via Catania, 467,98124 Messina ME	\N	\N	Organizzatore di eventi;Sala eventi;Servizio di catering;Consulente;Ristorante di cibo salutare;Ristorante di cucina mediterranea;Wedding planner;Location per matrimoni	4	2025-06-17 13:15:36.016556
40	Ristorante Sapore Divino	393 090 0909	\N	http://www.saporedivino.org/	Via Circuito,98164 Torre Faro ME	https://www.instagram.com/sapore_divino_ristorante	https://www.facebook.com/saporedivinoMe	Ristorante;Sala eventi;Organizzatore di eventi	467	2025-06-17 13:15:36.016556
41	Il Vicolo del Lago Home Restaurant	392 625 3209	ilvicolodellago@gmail.com	https://www.homerestaurantmessina.com/	Via Adolfo Romano, 48,98165 Ganzirri ME	https://www.instagram.com/ilvicolodellago	https://www.facebook.com/profile.php?id=61560993449814	Ristorante	48	2025-06-17 13:15:36.016556
42	Sandun Ceylon Food	389 564 5827	\N	https://www.facebook.com/profile.php?id=100093564590416	Via G. Garibaldi, 262,98121 Messina ME	\N	\N	Ristorante asiatico	12	2025-06-17 13:15:36.016556
43	RUSTI & MANCIA	389 545 3399	\N	\N	98121 Messina ME	\N	\N	Ristorante	\N	2025-06-17 13:15:36.016556
44	A ghiotta	389 153 4307	\N	\N	Via Ettore Lombardo Pellegrino,98123 105Messina ME	\N	\N	Ristorante di pesce	47	2025-06-17 13:15:36.016556
45	Istanbul Halal Kebab...& burger	389 039 5580	\N	\N	Via Catania, 11,98124 Messina ME	\N	\N	Ristorante asiatico	25	2025-06-17 13:15:36.016556
46	Molo33 - Messina	388 873 3503	\N	\N	Viale Boccetta, 17,98122 Messina ME	\N	\N	Ristorante	2	2025-06-17 13:15:36.016556
47	Pizzeria Il Papiro Beach	388 626 6696	\N	\N	V. Consolare Pompea,98167 Messina ME	\N	\N	Ristorante	1	2025-06-17 13:15:36.016556
48	Godo by Mostó	388 073 2439	\N	\N	Via Cavalieri della Stella, 39,98122 Messina ME	\N	\N	Ristorante;Pizzeria	61	2025-06-17 13:15:36.016556
49	Trattoria al Canale	379 259 1373	\N	\N	V. Consolare Pompea, 300,98164 Messina ME	\N	\N	Ristorante;Sala eventi;Diner;Organizzatore di eventi	219	2025-06-17 13:15:36.016556
50	Oro di Napoli	377 599 4739	\N	\N	Via Placida, 162a,98121 Messina ME	\N	\N	Ristorante	5	2025-06-17 13:15:36.016556
51	Sfizî Fritti… e poi… di Tiziana & Peppe	373 747 9819	\N	\N	Via Canalone,98165 Messina ME	\N	\N	Ristorante	158	2025-06-17 13:15:36.016556
52	Lido Zahir	371 375 3714	\N	https://www.facebook.com/zahir.messina/?ref=br_rs	SS114,km 12.200,98135 Messina ME	\N	\N	Ristorante;Bar;Pizzeria;Stabilimento balneare	246	2025-06-17 13:15:36.016556
53	Officina del Gusto	370 127 1806	giovanniursino@hotmail.com	https://ristoranteofficinadelgusto.it/	Via Fortino, 11,98164 Torre Faro ME	https://www.instagram.com/officina_del_gusto_messina	https://www.facebook.com/cristallmessina,https://www.facebook.com/officinadelgustomessina	Ristorante di pesce	188	2025-06-17 13:15:36.016556
54	Ristorante Panta Rei	370 123 2505	pantareitorrefaro@gmail.com,gaetano.borgosano86@gmail.com	https://www.pantarei-ristorante.com/	Via Pantanello,98164 Torre Faro ME	\N	https://www.facebook.com/profile.php?id=100095027984529	Ristorante	124	2025-06-17 13:15:36.016556
55	Da Zia Katia	368 741 5954	newcity.messina@gmail.com	http://www.daziakatia.com/	Via Cardines, 21,98122 Messina ME	https://www.instagram.com/da_zia_katia	https://www.facebook.com/NewCity.Messina	Ristorante italiano	413	2025-06-17 13:15:36.016556
56	L'ORSO IN TEGLIA	366 723 5091	\N	https://lorso.ristoratoretopsuite.com/	Viale S. Martino, 172,98123 Messina ME	\N	\N	Pizzeria;Ristorante	195	2025-06-17 13:15:36.016556
57	ToroNeroRais	366 710 2667	\N	\N	V. Consolare Pompea, 58A,98168 Messina ME	\N	\N	Ristorante;Sala eventi;Organizzatore di eventi;Lounge;Pizzeria	875	2025-06-17 13:15:36.016556
58	La Fabbrica del Kebab	366 496 8886	\N	https://m.facebook.com/pages/category/Product-Service/La-Fabbrica-del-Kebab-103286818153471/	Via I Settembre, 133,98122 Messina ME	\N	\N	Ristorante	55	2025-06-17 13:15:36.016556
59	Comparello Bello Sulla Spiaggia	366 292 6830	info@comparellobello.it	http://www.comparellobello.it/	V. Consolare Pompea, 909,98167 Messina ME	https://www.instagram.com/comparellobello,https://www.instagram.com/explore,https://www.instagram.com/rsrc.php,https://www.instagram.com/rsrc	https://www.facebook.com/comparellobellomessina,https://www.facebook.com/Comparello-Bello-Franchising-2075788542477037	Ristorante;Locale specializzato in cocktail;Hamburger;Pizzeria	233	2025-06-17 13:15:36.016556
938	Largo8	347 798 3212	\N	\N	Largo Saluzzo, 7/8,00182 Roma RM	\N	\N	Bistrò;Ristorante	161	2025-06-17 13:15:36.016556
60	Yuki Sushi Messina	366 205 1922	\N	https://www.yukisushi.restaurant/yuki-sushi-messina/	Via Uberto Bonino, 9,98124 Messina ME	\N	\N	Ristorante di sushi	654	2025-06-17 13:15:36.016556
61	Beautiful Beach	366 115 7021	\N	https://www.beautifulbeach.it/	SS 114 Orientale Sicula,km 11, 700,98135 Messina ME	\N	\N	Ristorante;Sala eventi;Sala giochi per bambini;Servizi per feste per bambini;Locale da ballo;Spazio per eventi;Ristorante italiano;Pizzeria;Pizza da asporto;Stabilimento balneare	61	2025-06-17 13:15:36.016556
62	L' Inferno Dei Polli	353 371 0672	\N	\N	S.da Comunale Santa Lucia, 127,98126 Messina ME	\N	\N	Ristorante	\N	2025-06-17 13:15:36.016556
63	Verace Fiammante	351 969 0085	\N	\N	P.za Duomo, 32,98122 Messina ME	\N	\N	Pizzeria;Pub;Ristorante	160	2025-06-17 13:15:36.016556
64	SANCTA	351 922 7573	\N	http://linktr.ee/sancta	Via XXVII Luglio, 125,98123 Messina ME	https://www.instagram.com/sancta.messina	https://www.facebook.com/sanctamessina	Ristorante fusion	42	2025-06-17 13:15:36.016556
65	Ristorante La Braceria del Lago	351 742 3600	\N	\N	Via Lago Grande, 99,98165 Messina ME	\N	\N	Ristorante	45	2025-06-17 13:15:36.016556
66	Carducci	351 683 7427	\N	\N	Piazza Giosuè Carducci, 8,98122 Messina ME	\N	\N	Ristorante	216	2025-06-17 13:15:36.016556
67	Carducci	351 683 7427	\N	\N	Piazza Giosuè Carducci, 8,98122 Messina ME	\N	\N	Ristorante	216	2025-06-17 13:15:36.016556
68	Il Vico del Corso	351 604 9427	\N	http://menudigitale.io/vucyq	Via S. Camillo, 24,98100 Messina ME	https://www.instagram.com/menudigitale.io	https://www.facebook.com/sharer	Steakhouse;Barbecue;Ristopub;Hamburger;Pub;Ristorante siciliano;Ristorante Tex-Mex	110	2025-06-17 13:15:36.016556
69	Smok Smokehouse	351 446 6053	\N	\N	Via Lepanto, 21/25,98122 Messina ME	\N	\N	Ristorante;Pub	19	2025-06-17 13:15:36.016556
70	CRUDO	351 438 4392	\N	\N	Largo Seggiola, 139,98123 Messina ME	\N	\N	Ristorante di sushi	46	2025-06-17 13:15:36.016556
71	Mannaia - La Braceria	351 402 6179	\N	\N	Via Giorgio La Pira, 6,98125 Messina ME	\N	\N	Ristorante	49	2025-06-17 13:15:36.016556
72	Ristorante Messina 41	351 154 6983	info@messina41.it	https://www.ristorantemessina41.com/	Viale Boccetta, 24,98122 Messina ME	\N	\N	Ristorante	\N	2025-06-17 13:15:36.016556
73	A gusto Mio	350 033 0869	\N	\N	V. Consolare Pompea, 1809,98165 Messina ME	\N	\N	Ristorante italiano	43	2025-06-17 13:15:36.016556
74	Zeronovanta	349 404 2159	\N	http://www.zeronovanta.me/	Via Solferino, 2,98122 Messina ME	\N	https://www.facebook.com/Zero90Clubbing	Ristorante	109	2025-06-17 13:15:36.016556
75	Carne Infornata Salvatore Vinci	349 264 8824	\N	\N	Strada Comunale S. Filippo,98144 Messina ME	\N	\N	Ristorante	12	2025-06-17 13:15:36.016556
76	Il giardino sul lago	349 218 6503	info@ilgiardinosullago.it	https://www.ilgiardinosullago.it/	Via Pantanello,98164 Torre Faro ME	https://www.instagram.com/il_giardinosullago	https://www.facebook.com/ilgiardinosullago	Ristorante di pesce	20	2025-06-17 13:15:36.016556
77	Cantina Solferino	348 914 6816	\N	\N	Via Solferino, 31,98122 Messina ME	\N	\N	Ristorante per aperitivi;Locale specializzato in cocktail	355	2025-06-17 13:15:36.016556
78	A Putia Osteria Siciliana	348 454 1876	\N	\N	Viale S. Martino, 47,98100 Messina ME	\N	\N	Ristorante	42	2025-06-17 13:15:36.016556
79	Al Morè	348 329 4135	info@almoreristorante.it	https://www.almoreristorante.it/	Via XXIV Maggio, 59 A/B,98124 Messina ME	https://www.instagram.com/_al_more__	https://www.facebook.com/profile.php?id=61552078015212&amp;mibextid=LQQJ4d	Ristorante	28	2025-06-17 13:15:36.016556
80	Al Morè Estivo	348 329 4135	\N	\N	98167 Messina ME	\N	\N	Ristorante	3	2025-06-17 13:15:36.016556
81	Krusty Burger	348 255 9385	\N	\N	Viale Annunziata,98168 Messina ME	\N	\N	Paninoteca;Ristorante americano;Hamburger	151	2025-06-17 13:15:36.016556
82	MESSINA DONER HALAL KEBAB	348 241 2164	\N	\N	Via G. Garibaldi, 147,98122 Messina ME	\N	\N	Ristorante di halal	133	2025-06-17 13:15:36.016556
83	The Jungle Beach Club	347 826 2677	info@thejunglebeachclub.it	http://www.thejunglebeachclub.it/	Via dei Due Mari 65 ex,Strada Statale 113 Dir, 12/300,98164 Messina ME	\N	\N	Ristorante;Pizzeria;Stabilimento balneare	581	2025-06-17 13:15:36.016556
84	Ristorante Quarto di Luna	347 765 6220	\N	\N	V. Consolare Pompea, 641/643,98167 Messina ME	\N	\N	Ristorante;Centro culturale	406	2025-06-17 13:15:36.016556
85	Ristorante paquito	347 716 2618	\N	\N	V. Consolare Pompea,98168 Ganzirri ME	\N	\N	Ristorante	95	2025-06-17 13:15:36.016556
86	A' Truscia	347 517 8960	\N	\N	Via G. Garibaldi, 93,98122 Messina ME	\N	\N	Ristorante da asporto	22	2025-06-17 13:15:36.016556
87	Pomodoro & Basilico Pizzeria	347 511 2228	\N	\N	Via Nazionale, 82,98134 Messina ME	\N	\N	Ristorante;Pizzeria	144	2025-06-17 13:15:36.016556
88	Ristorante Marina del Nettuno Yachting club Messina	347 289 0478	\N	\N	Batteria Masotto,Viale della Libertà,98121 Messina ME	\N	\N	Ristorante	392	2025-06-17 13:15:36.016556
89	Ristorante Marina del Nettuno Yachting club Messina	347 289 0478	\N	\N	Batteria Masotto,Viale della Libertà,98121 Messina ME	\N	\N	Ristorante	392	2025-06-17 13:15:36.016556
90	Morho	342 553 8118	\N	\N	V. Consolare Pompea, 1421,98166 Messina ME	\N	\N	Ristorante	20	2025-06-17 13:15:36.016556
91	Ristorante OFF Vicolo33	340 792 7917	\N	https://pro.pns.sm/771wb6i	V. Consolare Pompea, 269,98168 Messina ME	\N	\N	Ristorante;Locale specializzato in cocktail;Stabilimento balneare;Tapas bar	129	2025-06-17 13:15:36.016556
92	Sala Ricevimenti Maruzzella - Ristorante	340 639 7800	\N	https://sala-ricevimenti-maruzzella.jimdosite.com/	Vico Pennisi, 50,98128 Messina ME	\N	\N	Ristorante di pesce;Sala eventi;Servizio di catering;Pizzeria;Ristorante	120	2025-06-17 13:15:36.016556
93	Ristorante Arcadia	340 575 3716	\N	\N	Via Corbino Orso Mario,98124 Messina ME	\N	\N	Ristorante italiano	660	2025-06-17 13:15:36.016556
94	Ristorante Arcadia	340 575 3716	\N	\N	Via Corbino Orso Mario,98124 Messina ME	\N	\N	Ristorante italiano	660	2025-06-17 13:15:36.016556
95	L'Angolo Del Buongustaio	340 317 9749	\N	\N	Via Marco Polo, 408,98125 Messina ME	\N	\N	Ristorante	3	2025-06-17 13:15:36.016556
96	New World Sushi Bar	340 146 5670	info@eccellenzeitaliane.com	https://www.eccellenzeitaliane.com/aziende/NEW+WORLD+SUSHI+Di+Hu+Andrea/10080820	Via G. Garibaldi, 126,98122 Messina ME	https://www.instagram.com/worldsushi,https://www.instagram.com/eccellenzeitaliane	https://www.facebook.com/newworld.sushi,https://www.facebook.com/pages	Ristorante di sushi;Ristorante cinese;Ristorante giapponese	517	2025-06-17 13:15:36.016556
97	ViaLanterna VL	340 119 6466	domenico.pinzone@gmail.com	https://sulmenu.it/vialanterna/menu	Via G. Garibaldi, 56,98122 Messina ME	\N	\N	Pizzeria;Ristorante	146	2025-06-17 13:15:36.016556
98	ViaLanterna Il Faro	340 119 6466	\N	\N	Via Lanterna,98164 Messina ME	\N	\N	Ristorante;Pizzeria	15	2025-06-17 13:15:36.016556
99	Blanco Beach Club	340 009 7904	\N	http://www.facebook.com/blancobeachclubme	V. Consolare Pompea, 506,98167 Messina ME	\N	\N	Pizzeria;Bar;Stabilimento balneare;Lounge;Ristorante	1284	2025-06-17 13:15:36.016556
100	A Due Passi Dal Mare Ristorante Pizzeria	339 113 6859	\N	\N	98139 Messina ME	\N	\N	Ristorante	6	2025-06-17 13:15:36.016556
101	Piccolino Pasta Bar	333 450 6591	\N	\N	Via Loggia dei Mercanti, 24,98122 Messina ME	\N	\N	Ristorante italiano;Ristorante da asporto	220	2025-06-17 13:15:36.016556
102	OCTOPUS	333 391 2809	info@octopusmessina.it	http://www.octopusmessina.it/	V. Consolare Pompea,98168 Pace ME	https://www.instagram.com/octopusmessina	https://www.facebook.com/octopusmessina,https://www.facebook.com/plugins	Ristorante;Servizio di noleggio biciclette;Noleggio barche;Scuola di vela	214	2025-06-17 13:15:36.016556
103	Parking Via Bonino Messina	331 567 3446	viaboninoparking@gmail.com	https://www.parkingviabonino.com/	Via Uberto Bonino, 5,98124 Messina ME	https://www.instagram.com/parkingviabonino	https://www.facebook.com/ParkingViaBonino	Parcheggio con piazzole stanziali per camper;Bancomat;Meccanico e assistenza automobili;Minimarket;Negozio di frutta e verdura;Benzinaio;Area di parcheggio;Ristorante	140	2025-06-17 13:15:36.016556
104	B-Side Drink Food & More	331 360 6563	\N	https://pnssm.pro/qtopo2b	Via Saro Leonardi,98168 Messina ME	\N	\N	Ristorante;Bar	2	2025-06-17 13:15:36.016556
105	Av Lunch Cucina Siciliana	331 360 6507	\N	https://www.instagram.com/reel/C_Zscv9tdex/	Via Antonino Martino, 40,98123 Messina ME	https://www.instagram.com/rsrc.php,https://www.instagram.com/av.lunch,https://www.instagram.com/rsrc	\N	Diner;Ristorante	4	2025-06-17 13:15:36.016556
106	La Fabbrica Alcolica	331 325 7049	\N	https://m.facebook.com/lafabbricaalcolicamessina/	Via Cesare Battisti, 24,98122 Messina ME	\N	\N	Locale specializzato in cocktail;Servizio di catering;Ristorante per aperitivi	108	2025-06-17 13:15:36.016556
107	BHO Bar/Hostarìa	329 841 7432	\N	\N	Via Lepanto, 21,98122 Messina ME	\N	\N	Ristorante	22	2025-06-17 13:15:36.016556
108	Yummy HALAL kebab	329 799 6436	\N	\N	Via T. Cannizzaro, 38,98122 Messina ME	\N	\N	Ristorante di halal	70	2025-06-17 13:15:36.016556
109	Vegan e Veg	329 613 8626	\N	https://www.facebook.com/veganeveg	Via Giuseppe Natoli, 10,98123 Messina ME	\N	\N	Ristorante;Servizio di catering;Scuola di cucina;Ristorante da asporto	169	2025-06-17 13:15:36.016556
110	Quattro Calici	329 100 9901	\N	https://www.facebook.com/share/1FTkv9BBss/	Via Camiciotti, 10/12,98123 Messina ME	\N	\N	Ristorante	119	2025-06-17 13:15:36.016556
111	La Spiaggetta	328 688 7554	\N	http://www.lidolaspiaggetta.it/	V. Consolare Pompea,98168 Messina ME	https://www.instagram.com/laspiaggettabeachclub	https://www.facebook.com/laspiaggettabeachclub	Ristorante;Scuola di nuoto per neonati;Bed & Breakfast;Noleggio barche;Locale specializzato in cocktail;Bar caffè;Spiaggia pubblica;Stabilimento balneare;Scuola di surf	268	2025-06-17 13:15:36.016556
112	Oxtrica	327 532 7417	\N	https://www.facebook.com/oxtrica	V. Torre Nuova, 81,98164 Torre Faro ME	\N	\N	Ristorante	166	2025-06-17 13:15:36.016556
113	RENZO Sapori e Tradizioni	327 013 2419	\N	\N	Via Lago Grande, 32,98165 Messina ME	\N	\N	Ristorante	91	2025-06-17 13:15:36.016556
114	Nonna Lilla - Trattoria Marinara	320 374 9409	\N	http://www.nonnalilla.it/	Via Verso Lido,98165 Messina ME	\N	\N	Ristorante di pesce;Ristorante italiano;Ristorante siciliano	844	2025-06-17 13:15:36.016556
115	TINA PICA	392 794 6918	\N	http://www.tinapicamasteventi.it/	19, V. G. Meli,90133 Palermo PA	\N	https://www.facebook.com/Tina-Pica-Refreshment-Enjoyment-318255618261699	Ristorante con discoteca;Bar;Servizio di catering;Organizzatore di eventi;Spazio per eventi	362	2025-06-17 13:15:36.016556
116	Amari Ventitre Restaurant	392 673 1349	info@amariventitre.it	http://www.xn--amariventitr-8db.it/	Via E. Amari, 28,90139 Palermo PA	https://www.instagram.com/amari_ventitre	\N	Ristorante;Bar;Gastronomia;Gelateria;Pasticceria;Pizzeria	103	2025-06-17 13:15:36.016556
117	Ristorante. due leoni	392 595 8772	\N	\N	Via Francesco Maria Alias,90145 Palermo PA	\N	\N	Ristorante scozzese	\N	2025-06-17 13:15:36.016556
118	STUZZICANDO	392 581 5107	\N	\N	Via delle Case Nuove, 27,90134 Palermo PA	\N	\N	Ristorante;Pizzeria	1042	2025-06-17 13:15:36.016556
119	A'Cuncuma Restaurant	392 489 3054	info@acuncumarestaurant.com	https://www.acuncumarestaurant.com/it/	Via Judica, 21,90134 Palermo PA	https://www.instagram.com/acuncumarestaurant	https://www.facebook.com/ACuncumaRestaurant	Ristorante haute cuisine;Ristorante di pesce	310	2025-06-17 13:15:36.016556
120	Risto Saint & Demons Cafè	392 462 7505	\N	\N	Via Villagrazia, 79,90125 Palermo PA	\N	\N	Ristorante	\N	2025-06-17 13:15:36.016556
121	Ferramenta	392 294 3548	\N	\N	Piazza Giovanni Meli, 8,90133 Palermo PA	\N	\N	Ristorante;Locale specializzato in cocktail;Enoteca	893	2025-06-17 13:15:36.016556
122	aTipico	392 148 4719	\N	https://m.facebook.com/atipico.palermo/	Via Mariano Stabile, 47,90139 Palermo PA	\N	\N	Ristorante vegano;Locale specializzato in cocktail;Ristopub	517	2025-06-17 13:15:36.016556
123	Casa Massaro	392 052 1461	\N	https://m.facebook.com/CasaMassaroPalermo/?locale2=it_IT	Via Ernesto Basile, 18/20,90128 Palermo PA	\N	\N	Ristorante	113	2025-06-17 13:15:36.016556
124	Appeti'	391 757 5120	\N	\N	Via E. Amari, 60,90139 Palermo PA	\N	\N	Ristorante	199	2025-06-17 13:15:36.016556
125	AMMIRATA	389 884 6783	\N	http://www.ammirata.it/	Via Orologio, 26,90133 Palermo PA	\N	\N	Ristorante italiano	1032	2025-06-17 13:15:36.016556
126	Genesi Birreria	389 691 8114	\N	https://m.facebook.com/birreriagenesipalermo/	Via Monsignore Serio Bernardo,90145 Palermo PA	\N	\N	Ristorante;Birreria;Bistrò;Hamburger;Pizzeria;Pub	630	2025-06-17 13:15:36.016556
127	Cibus Sicilian Food Factory	389 663 6693	cibusfoodfactory@gmail.com	https://www.cibusfoodfactory.it/	Via Principe di Belmonte, 23,90139 Palermo PA	\N	https://www.facebook.com/CibusPalermo	Ristorante;Pizzeria	376	2025-06-17 13:15:36.016556
128	Kaltès Ristorandovi	389 645 6454	\N	https://webapp.alvolo.app/5T46	Via Beato Angelico, 16,90145 Palermo PA	\N	\N	Ristorante	14	2025-06-17 13:15:36.016556
129	Sardina PastaBar Palermo	389 189 3380	\N	https://sardinapastabar.plateform.app/	Via dei Cassari, 41/43,90133 Palermo PA	\N	\N	Ristorante di pesce	667	2025-06-17 13:15:36.016556
130	Dante170 restaurant	389 187 9120	\N	\N	Via Dante, 170,90141 Palermo PA	\N	\N	Ristorante;Sala eventi	984	2025-06-17 13:15:36.016556
131	Stricasale Osteria	389 131 4429	\N	\N	Via Bottai, 18,90133 Palermo PA	\N	\N	Ristorante siciliano	292	2025-06-17 13:15:36.016556
132	Casa Nostra	388 828 5065	\N	http://www.casanostrapizzaecucina.it/	Piazza Principe di Camporeale, 13 14 15,90100 Palermo PA	\N	\N	Pizzeria;Ristorante	453	2025-06-17 13:15:36.016556
133	I tre moschettieri	388 803 6499	\N	\N	Via Perpignano, 107,90135 Palermo PA	\N	\N	Ristorante	20	2025-06-17 13:15:36.016556
134	Molo Sant'Erasmo - Trattoria sul Mare	388 789 2914	trattoria@molosanterasmo.it	https://www.molosanterasmo.it/	Caletta Sant'Erasmo,90123 Palermo PA	https://www.instagram.com/molosanterasmo	https://www.facebook.com/molosanterasmo	Ristorante di pesce	1338	2025-06-17 13:15:36.016556
135	Vabbè Bazar	388 434 5001	\N	\N	Discesa Maccheronai, 39,90128 Palermo PA	\N	\N	Ristorante	\N	2025-06-17 13:15:36.016556
136	La Gondola	388 128 2666	\N	https://lagondola1-restaurant.business.site/?m=true	Via Principe Scordia, 144,90139 Palermo PA	\N	\N	Ristorante;Ristorante di pesce	753	2025-06-17 13:15:36.016556
137	PESCHERIA ONDA BLU PALERMO	388 074 3141	\N	\N	Via Onorato Carmelo, 42,90129 Palermo PA	\N	\N	Pescheria;Gastronomia;Lavorazione del pesce;Ristorante di pesce;Grossista di pesce;Sushi takeaway	19	2025-06-17 13:15:36.016556
138	KALTA SPORTY VILLAGE SSD	380 756 8168	\N	https://www.sportyvillage.it/	Via Beato Angelico, 16,90145 Palermo PA	\N	\N	Ristorante;Bar;Scuola di danza;Campo da calcetto;Palestra;Scuola di arti marziali;Pizzeria;Club di tennis;Club sportivo;Piscina	517	2025-06-17 13:15:36.016556
139	Ristorante Pescheria CB Sea Food	380 695 1178	\N	https://cbseafoodristorante.it/	Via Leonardo da Vinci, 294,90135 Palermo PA	\N	\N	Pescheria;Gastronomia;Ristorante di pesce	170	2025-06-17 13:15:36.016556
140	Tritalo Mediterraneo	380 266 1262	petrotto68@hotmail.it	https://www.ristorantetritalomediterraneo.com/	Via Principe di Belmonte, 84/A,90139 Palermo PA	https://www.instagram.com/tritalomediterraneo	https://www.facebook.com/tritalomediterraneo	Ristorante;Pizzeria	798	2025-06-17 13:15:36.016556
141	Da Sasà UDITORE	380 231 5622	\N	\N	Piazza Chiesa Sant'Alfonso Dè Liguori, 12f,90145 Palermo PA	\N	\N	Ristorante	65	2025-06-17 13:15:36.016556
142	Bar Splendore	379 203 3974	\N	\N	Viale Amedeo d'Aosta, 24/A,90123 Palermo PA	\N	\N	Ristorante;Bar	907	2025-06-17 13:15:36.016556
143	Bar Blanco	379 120 4575	\N	https://www.facebook.com/barblancopalermo	Via Gaspare Palermo, 67/69 3791204575,90127 Palermo PA	\N	\N	Ristorante;Caffetteria;Gastronomia;Gelateria;Bar	101	2025-06-17 13:15:36.016556
144	Gola & Braciola il Risto Service	376 214 9495	\N	https://www.instagram.com/gola_braciola	Via Ercole Bernabei, 34,90145 Palermo PA	https://www.instagram.com/rsrc.php,https://www.instagram.com/gola_braciola,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante di cucina mediterranea	313	2025-06-17 13:15:36.016556
145	Celso	376 193 5510	\N	https://www.facebook.com/trattoriacelso	Via Maqueda, 356,90133 Palermo PA	\N	\N	Ristorante siciliano	351	2025-06-17 13:15:36.016556
146	Calamida bistrot sul mare	375 797 7188	\N	https://www.calamida.it/	Via Cala,90133 Palermo PA	https://www.instagram.com/calamida_bistrotsulmare	https://www.facebook.com/CalamidaBistrotsulmare	Ristorante italiano;Bar;Ristorante di pesce;Cucina italiana meridionale	1230	2025-06-17 13:15:36.016556
147	Ristopescheria da mare by Cotto da Mare	375 729 9666	ristopescheria.palermo@gmail.com,info@ristopescheriadamare.it	https://ristopescheriapalermo.it/	Via Giuseppe Sciuti, 77,90144 Palermo PA	https://www.instagram.com/ristopescheria_da_mare	https://www.facebook.com/ristopescheriadamare	Ristorante di pesce	288	2025-06-17 13:15:36.016556
148	Le Angeliche	375 687 4492	info@leangeliche.it	http://www.leangeliche.it/	Vicolo Abbadia, 10,90134 Palermo PA	https://www.instagram.com/leangelichebistro	https://www.facebook.com/leangeliche	Ristorante	736	2025-06-17 13:15:36.016556
149	161 lounge restaurant	375 646 1375	\N	\N	Via della Libertà, 161,90143 Palermo PA	\N	\N	Ristorante	163	2025-06-17 13:15:36.016556
150	Sobremesa - Ristorantino	375 524 5455	\N	https://www.facebook.com/sobremesaristorantino/?utm_source=tripadvisor&utm_medium=referral	Piazza Cassa di Risparmio, 11,90133 Palermo PA	\N	\N	Ristorante	379	2025-06-17 13:15:36.016556
151	i Giardini di Villa Palermo	371 694 4557	\N	\N	Via Gaetano la Loggia, 124,90129 Palermo PA	\N	\N	Ristorante	7	2025-06-17 13:15:36.016556
152	Opera - Ristorante | Pizzera	370 157 6185	\N	\N	Via Ludovico Ariosto, 11,90144 Palermo PA	\N	\N	Ristorante	13	2025-06-17 13:15:36.016556
153	Galaxy Burger	370 127 7350	\N	\N	Via Maresciallo Guglielmo Pecori Giraldi, 41,90123 Palermo PA	\N	\N	Ristorante per famiglie	51	2025-06-17 13:15:36.016556
154	Le magnolie food	366 377 5977	prenotazioni@lemagnoliefood.it	https://lemagnoliefood.it/	Viale delle Magnolie, 25/27/29,90144 Palermo PA	https://www.instagram.com/lemagnoliefood_	https://www.facebook.com/opalwordpress,https://www.facebook.com/lemagnoliefoodpalermo2019	Ristorante;Hamburger;Pizzeria	319	2025-06-17 13:15:36.016556
155	L'anciova	366 150 0881	\N	\N	Via Volturno, 41,90138 Palermo PA	\N	\N	Ristorante;Ristorante italiano;Pizzeria	463	2025-06-17 13:15:36.016556
156	Trattoria Al Sorriso	351 900 5584	\N	\N	Via Rocco Pirri, 20,90123 Palermo PA	\N	\N	Ristorante siciliano	1438	2025-06-17 13:15:36.016556
157	RADICI. Piccolo Museo della Natura	351 834 0526	info@radicipiccolomuseo.it,nfo@radicipiccolomuseo.it	http://www.radicipiccolomuseo.it/	Via Antonio Gagini, 23,90133 Palermo PA	https://www.instagram.com/radicipiccolomuseodellanatura,https://www.instagram.com/radicimuseodellanatura	https://www.facebook.com/radicipiccolomuseodellanatura	Ristorante;Atelier;Libreria;Caffetteria;Museo;Centro culturale	170	2025-06-17 13:15:36.016556
158	zoghino"	351 645 6925	\N	\N	Viale dell'Orsa Maggiore, 92/94/96,90125 Palermo PA	\N	\N	Ristorante;Pizzeria;Pizza da asporto	211	2025-06-17 13:15:36.016556
159	Ficano Hamburgheria | Steak House	351 573 2468	\N	https://www.ficanofood.it/menu/	Viale della Regione Siciliana, 2669,90145 Palermo PA	https://www.instagram.com/ficano_steakhouse	https://www.facebook.com/Ficano_Steak-House-100369945949000	Ristorante	233	2025-06-17 13:15:36.016556
160	Stand Florio	351 570 2022	info@standflorio.it	https://www.standflorio.it/	Via Messina Marine, 40,90123 Palermo PA	https://www.instagram.com/standfloriopalermo	https://www.facebook.com/OfficialStandFlorio	Ristorante;Punto d'interesse culturale;Spazio per eventi;Punto di riferimento storico	640	2025-06-17 13:15:36.016556
161	Gastronomia km0 Ristoro di Sala Giuseppe	351 530 2198	\N	\N	Via Felice Bisazza, 54,90145 Palermo PA	\N	\N	Ristorante	11	2025-06-17 13:15:36.016556
162	Ficano Le mangiate di Sicilia	351 527 8626	\N	\N	Via Guido D'Arezzo, 18,90144 Palermo PA	\N	\N	Ristorante	22	2025-06-17 13:15:36.016556
163	Tara - Bottega e Cucina	351 517 5861	\N	https://tarabottegaecucina.com/	Via Maqueda, 204,Via Maqueda, 208,90134 Palermo PA	https://www.instagram.com/tarabottegaecucina	https://www.facebook.com/tarabottegaecucina	Ristorante	2180	2025-06-17 13:15:36.016556
164	Taverna Dei Canti	351 500 6009	\N	http://www.tavernadeicanti.it/	Via Maqueda, 229,90133 Palermo PA	\N	https://www.facebook.com/tavernadeicanti	Ristorante siciliano	8834	2025-06-17 13:15:36.016556
165	Cre.Zi. Plus	351 409 5564	info@creziplus.it	http://www.creziplus.it/	Via Paolo Gili, 4,90138 Palermo PA	https://www.instagram.com/creziplus	https://www.facebook.com/creziplus	Ristorante;Centro culturale	848	2025-06-17 13:15:36.016556
166	Encanto Burger	351 340 5719	\N	https://www.encantoburger.com/home	Via Venezia, 63/65,90133 Palermo PA	\N	\N	Ristorante;Hamburger;Steakhouse	660	2025-06-17 13:15:36.016556
167	Molo 53	351 336 7509	molo53srl@gmail.com	https://molo-53.it/	Via Filippo Patti, 30,90133 Palermo PA	\N	\N	Ristorante	271	2025-06-17 13:15:36.016556
168	Concetta - Autentico Bistrò Siciliano	351 309 7214	\N	https://linktr.ee/concettabistro	Via Vittorio Emanuele, 444,90039 Palermo PA	https://www.instagram.com/concettabistro	https://www.facebook.com/profile.php?id=61570098122322	Bistrò;Ristorante	365	2025-06-17 13:15:36.016556
169	Hasitta	351 244 9516	lgelatiere.palermo@gmail.com,arwebwork@gmail.com	http://www.arcompany.net/ilgelatiere	Via Cristofaro Scobar, 47,90145 Palermo PA	https://www.instagram.com/il_gelatiere	https://www.facebook.com/ilgelatierepalermo	Ristorante	\N	2025-06-17 13:15:36.016556
170	Good Food Drink | Ristorante Panineria Drinkeria Aperto fino a tarda Notte	351 223 0851	\N	\N	Via Guido D'Arezzo, 18,90144 Palermo PA	\N	\N	Ristorante;Locale specializzato in cocktail;Hamburger;Pub	295	2025-06-17 13:15:36.016556
171	Moon Indian Ristorante Palermo	351 177 3017	\N	https://moonindian.it/	Via Giuseppe la Masa, 2,90139 Palermo PA	\N	\N	Ristorante indiano	524	2025-06-17 13:15:36.016556
172	Made in Italy Ristorante Pizzeria Baby Park Eventi Dance Karaoke	351 057 0091	\N	\N	Via Messina Marine, 118,90123 Palermo PA	\N	\N	Ristorante;Parco giochi;Bar;Sala giochi per bambini;Locale da ballo;Discoteca;Spazio per eventi;Locale per il karaoke;Terrazza panoramica;Pizzeria	303	2025-06-17 13:15:36.016556
173	Ambara Rest Italian	351 041 3504	\N	http://www.vintireci.it/	Viale della Regione Siciliana Nord Ovest, 3260,90145 Palermo PA	\N	\N	Ristorante Peranakan	\N	2025-06-17 13:15:36.016556
174	TED Accademia del Gusto: Ristorante Didattico	350 822 2692	prenotazioni@accademiated.it,tedformazione@gmail.com	https://www.accademiated.it/	Via Filippo Pecoraino,90124 Palermo PA	https://www.instagram.com/tedformazione	https://www.facebook.com/tedformazioneprofessionale,https://www.facebook.com/policy	Ristorante	32	2025-06-17 13:15:36.016556
175	Pastory | ristorante di pasta fresca	350 011 5417	pastorypalermo@gmail.com	https://www.pastory.it/	Via Sammartino, 19/C D E,Via Dante, 54b,90141 Palermo PA	https://www.instagram.com/pastory_palermo	https://www.facebook.com/pastorypalermo	Ristorante	653	2025-06-17 13:15:36.016556
176	Ristorante Planta	348 747 7909	\N	http://www.plantapalermo.it/menu/	Via Alessandro Volta, 22,90133 Palermo PA	\N	\N	Ristorante per aperitivi	255	2025-06-17 13:15:36.016556
177	Cartari Locanda	348 743 0818	\N	\N	Via dei Cartari, 1,90133 Palermo PA	\N	\N	Ristorante;Locale specializzato in cocktail;Ristorante di cibo locale	364	2025-06-17 13:15:36.016556
178	Ristorantino Da Spanò	348 562 8789	\N	\N	Cortile Gesù e Maria Al Papireto, 2,90134 Palermo PA	\N	\N	Ristorante	587	2025-06-17 13:15:36.016556
179	Casa mia - trattoria - parco giochi	348 241 2947	\N	http://casamiatrattoria.it/	Via Michelangelo Falvetto, 23,90129 Palermo PA	\N	\N	Ristorante	3	2025-06-17 13:15:36.016556
180	Il Vizietto Bistrot alla Vucciria	347 896 3042	\N	\N	Via Argenteria, 32/34,90133 Palermo PA	\N	\N	Ristorante;Diner	374	2025-06-17 13:15:36.016556
181	MEC Restaurant	347 753 2005	\N	https://www.mecpalermo.it/	Via Vittorio Emanuele, 452,90134 Palermo PA	\N	\N	Ristorante haute cuisine	302	2025-06-17 13:15:36.016556
182	Bar Stagnitta Café & Cucina	347 588 0158	\N	\N	Viale Michelangelo, 187/191,90145 Palermo PA	\N	\N	Ristorante;Pasticceria;Gelateria;Pizzeria;Bar	209	2025-06-17 13:15:36.016556
183	Da Clà	347 350 8911	\N	\N	Via Mulini, 52,90135 Palermo PA	\N	\N	Pizzeria;Pizzeria a domicilio;Ristorante	233	2025-06-17 13:15:36.016556
184	MACCIO restaurant Osteria Alcolica	346 154 0413	\N	\N	Via Orologio, 22,90133 Palermo PA	\N	\N	Ristorante;Birreria all'aperto;Birreria;Gastronomia;Ristopub;Ristorante per aperitivi	403	2025-06-17 13:15:36.016556
185	Panineria Da Bartolo	345 976 4852	\N	\N	Via Barisano da Trani, 20,90145 Palermo PA	\N	\N	Ristorante	29	2025-06-17 13:15:36.016556
186	Ristorante Castello a Mare	345 074 3095	info@natalegiunta.it	http://www.natalegiunta.it/	Via Filippo Patti,90133 Palermo PA	\N	\N	Ristorante	813	2025-06-17 13:15:36.016556
187	Osteria Popolare Nonna Rita Palermo	345 061 5408	osterianonnarita@gmail.com	http://www.osterianonnarita.it/	Via Antonio Pacinotti, 60,90145 Palermo PA	https://www.instagram.com/nonnarita_osteria	https://www.facebook.com/nonnaritaosteria	Ristorante	261	2025-06-17 13:15:36.016556
188	DOC Cucina & Griglia	342 740 1763	\N	https://www.instagram.com/doc_cucinaegriglia/	Via Generale Cantore Antonino, 9,90141 Palermo PA	https://www.instagram.com/rsrc.php,https://www.instagram.com/doc_cucinaegriglia,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante;Specialità carne alla griglia;Hamburger;Steakhouse	486	2025-06-17 13:15:36.016556
189	TuttiBrilli - wine food drink	342 516 9640	fadorosrl@gmail.com	http://www.tuttibrilli.com/	Via Principe di Villafranca, 54,90141 Palermo PA	https://www.instagram.com/enotecatuttibrilli	https://www.facebook.com/tuttibrillienoteca	Ristorante;Locale specializzato in cocktail;Ristorante per aperitivi;Enoteca	353	2025-06-17 13:15:36.016556
190	Dainotti's da Arianna	340 870 3497	\N	https://www.facebook.com/Dainottis-Apericapo-1508594089354726/	Via Porta Carini, 51,90134 Palermo PA	\N	\N	Paninoteca;Gastronomia;Fast food;Ristorante di cucina mediterranea;Ristorante	1328	2025-06-17 13:15:36.016556
191	Ciliegino	340 848 4405	info@ciliegino.eu	http://www.ciliegino.eu/	Viale Michelangelo,90146 Palermo PA	https://www.instagram.com/cilieginoristopizza	https://it-it.facebook.com/pages/Ciliegino-pizza-pasta-e/186793321516477	Ristorante	\N	2025-06-17 13:15:36.016556
192	Scolapasta	340 834 1482	\N	\N	Via Alessandro Paternostro, 49/51,90133 Palermo PA	\N	\N	Ristorante	577	2025-06-17 13:15:36.016556
193	NOVA food pairing	340 784 4226	info@novafoodpairing.it,gscozzola@gmail.com	https://novafoodpairing.it/	Via Materassai, 72,90133 Palermo PA	https://www.instagram.com/nova_food_pairing	https://www.facebook.com/novafoodpairing	Ristorante	369	2025-06-17 13:15:36.016556
194	Cook Ti Unci	340 616 1873	\N	https://www.facebook.com/cooktiunci.it	Via Matteo Bonello, 31,90134 Palermo PA	\N	\N	Ristorante	69	2025-06-17 13:15:36.016556
195	LaB by Busiate - Gastronomia Veloce	340 349 6807	info.busiate@gmail.com	http://www.busiate.com/	Via Isidoro la Lumia, 29A,90139 Palermo PA	https://www.instagram.com/busi.ate	https://www.facebook.com/busiate	Ristorante;Fast food;Negozio di pasta fresca;Gastronomia	173	2025-06-17 13:15:36.016556
196	Osteria Alivàru da Carlo Napoli	340 308 1048	\N	https://www.alivaru.com/	Via della Vetriera, 1,90133 Palermo PA	https://www.instagram.com/alivaru_dacarlo	https://www.facebook.com/2008,https://www.facebook.com/OsteriaAlivaru	Ristorante siciliano	757	2025-06-17 13:15:36.016556
197	Nino 'u Ballerino	339 695 0106	info@ninouballerino.it,privacy@ninouballerino.it	https://ninouballerinopalermo.it/	76/78,Corso Camillo Finocchiaro Aprile,90138 Palermo PA	https://www.instagram.com/ninouballerino	https://www.facebook.com/NinouBallerino.StreetFood	Ristorante;Gastronomia;Paninoteca	1979	2025-06-17 13:15:36.016556
198	La Spaghetteria	339 633 2011	\N	\N	Via Francesco Salomone, 33,90138 Palermo PA	\N	\N	Ristorante	21	2025-06-17 13:15:36.016556
199	Sbafo Ristorante	339 459 5288	\N	https://instagram.com/sbaforestaurant?igshid=YmMyMTA2M2Y=	Via Giuseppe Sciuti, 104H,90144 Palermo PA	https://www.instagram.com/rsrc.php,https://www.instagram.com/sbaforestaurant,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante	134	2025-06-17 13:15:36.016556
200	La Coccinella da Benito	339 344 8305	\N	\N	Viale Regione Siciliana, 5009,90124 Palermo PA	\N	\N	Ristorante;Bar tabaccheria	170	2025-06-17 13:15:36.016556
201	Il Vecchio Cortile	339 132 2768	azsparaciofrancesco@libero.it,info@localweb.it	http://ilvecchiocortile.it/	Via Antonio Veneziano, 104,90138 Palermo PA	\N	https://www.facebook.com/IlVecchioCortileRistorantePizzeria	Ristorante;Pizzeria	768	2025-06-17 13:15:36.016556
202	IL VECCHIO MAFONE	338 886 2268	\N	https://social.quandoo.com/en/groups/il-vecchio-mafone-99389	Via Judica, 22,90134 Palermo PA	\N	\N	Ristorante di pesce;Ristorante italiano	401	2025-06-17 13:15:36.016556
203	Cortiletto Mazzini	338 104 4955	\N	\N	Via Giuseppe Mazzini, 23,90139 Palermo PA	\N	\N	Ristorante	279	2025-06-17 13:15:36.016556
204	Finch Sushi	337 103 0456	\N	\N	Piazzetta Angelina Lanza, 10,90133 Palermo PA	\N	\N	Ristorante di sushi	245	2025-06-17 13:15:36.016556
205	Brunaccini Wine Restaurant	335 657 3939	\N	https://landing.brunacciniwinerestaurant.it/	Piazzetta Lucrezia Brunaccini, 9,90134 Palermo PA	\N	\N	Ristorante	83	2025-06-17 13:15:36.016556
206	Osaki Restaurant Palermo	334 231 1888	\N	https://www.osakirestaurants.it/?fbclid=PAY2xjawH17e9leHRuA2FlbQIxMQABpt-zu013nw-rDuERJIdZxlyP9EreIraqJX4pkWb4rA9eUyppHj2GXl_l_w_aem_H8ZV9VHlV4B0i5pTC667hA	C.so Calatafimi, 691,90129 Palermo PA	https://www.instagram.com/osaki.restaurants_	https://www.facebook.com/osakicarini	Ristorante giapponese	706	2025-06-17 13:15:36.016556
207	Anciova	333 784 8977	\N	\N	Piazza Fonderia, 1,90133 Palermo PA	\N	\N	Ristorante	162	2025-06-17 13:15:36.016556
208	MOODDICA	333 752 9841	\N	\N	Via Bottai, 34/36,90133 Palermo PA	\N	\N	Ristorante per aperitivi;Paninoteca;Enoteca	244	2025-06-17 13:15:36.016556
209	Don Ciccio Trattoria Palermo , Don Ciccio, Palermo	333 651 4012	\N	\N	Vicolo della Fonderia, 3,90133 Palermo PA	\N	\N	Ristorante siciliano;Ristorante	21	2025-06-17 13:15:36.016556
284	My Way Pizzeria Ristorante	388 812 6806	\N	\N	Via Nazionale, 311,98060 Falcone ME	\N	\N	Pizzeria;Ristorante	51	2025-06-17 13:15:36.016556
210	Bollicina Palermo	333 498 3266	garante@gpdp.it,amministrazione@gruppolpt.it,dpo@arubapec.it	https://bollicinaclub.it/	Via Isidoro la Lumia, 24,90139 Palermo PA	https://www.instagram.com/bollicinapalermo	https://www.facebook.com/profile.php?id=100085586595222	Ristorante per aperitivi;Locale specializzato in cocktail;Lounge;Pub	99	2025-06-17 13:15:36.016556
211	Talea - Orto Botanico	333 469 7455	\N	https://www.facebook.com/taleaortobotanico	Via Lincoln, 2,90123 Palermo PA	\N	\N	Ristorante;Bar	295	2025-06-17 13:15:36.016556
212	Vucìa - Cucina Siciliana	333 393 0477	\N	https://social.quandoo.com/en/groups/vucia-102505	Via Maqueda, 255,90133 Palermo PA	\N	\N	Ristorante siciliano	1872	2025-06-17 13:15:36.016556
213	Gohan Forum - Ristorante Giapponese	333 275 2799	gohan@gohangroup.it	https://palermo-forum.gohan-sushi.it/it/	Via Filippo Pecoraino, snc,90124 Palermo PA	https://www.instagram.com/gohanforum	https://www.facebook.com/gohanforum	Ristorante giapponese	649	2025-06-17 13:15:36.016556
214	PIZZA E POLLI DA JOHNNY	333 241 1868	\N	\N	Via Rinaldo d'Aquino, 39/41,90135 Palermo PA	\N	\N	Ristorante;Ristorante di ali di pollo;Pizzeria a domicilio;Paninoteca	91	2025-06-17 13:15:36.016556
215	RISTORANTE PRIMI PIATTI	333 181 2637	\N	http://www.menudigitale.io/xmgam	Quattro Canti,Vicolo S. Giuseppe, 2/c,90134 Palermo PA	https://www.instagram.com/menudigitale.io	https://www.facebook.com/sharer	Ristorante italiano;Pizzeria	1264	2025-06-17 13:15:36.016556
216	Trattoria Bersagliere	333 126 3444	\N	\N	Via S. Nicolò All'Albergheria, 38,90134 Palermo PA	\N	\N	Ristorante siciliano;Ristorante italiano	1009	2025-06-17 13:15:36.016556
217	La Trinacria Pizza e Polli	331 993 7561	\N	\N	Via Giuseppe Pitrè, 195,90135 Palermo PA	\N	\N	Ristorante	524	2025-06-17 13:15:36.016556
218	Lo Scrigno di Donna Rosa	331 905 3305	\N	\N	Via Agrigento, 12,90141 Palermo PA	\N	\N	Ristorante	655	2025-06-17 13:15:36.016556
219	Giambertone Cucina Pizza Gourmet	331 666 2374	\N	\N	Via Montepellegrino, 161,90142 Palermo PA	\N	\N	Ristorante	201	2025-06-17 13:15:36.016556
220	Belle Èpoque- La Brasserie dal 1989	331 580 1027	\N	\N	Via Mariano d'Amelio, 74/76,90143 Palermo PA	\N	\N	Ristorante	1043	2025-06-17 13:15:36.016556
221	Ristorante Graziano al mare	331 150 2751	\N	https://grazianoalmare.com/link-tree/	Via Padre Messina Giovanni, 1,90123 Palermo PA	\N	\N	Ristorante siciliano	461	2025-06-17 13:15:36.016556
222	Stuzzicherie di Mare	329 936 0006	\N	\N	Via Guglielmo Il Buono, 41,90100 Palermo PA	\N	\N	Ristorante di pesce	578	2025-06-17 13:15:36.016556
223	Rosso DiVino Ristorante Pizzeria	329 916 8522	info@rossodivinopizzaecucina.it,ristorantedellantiquario@yahoo.com	http://www.rossodivinopizzaecucina.it/	Via Roma, 475,90139 Palermo PA	https://www.instagram.com/rossodivinopizzaecucina,https://www.instagram.com/cookiescript	https://www.facebook.com/ChefGiuseppeCitarda,https://www.facebook.com/CookieScript	Ristorante siciliano	256	2025-06-17 13:15:36.016556
224	Le Capriate	329 828 5620	\N	\N	Viadotto Carlo Perrier, 3,90125 Palermo PA	\N	\N	Ristorante	31	2025-06-17 13:15:36.016556
225	Osteria Sciapò	329 635 7998	\N	https://social.quandoo.com/en/groups/osteria-sciapo-99584	Via Giuseppe la Masa, 11,90139 Palermo PA	\N	\N	Ristorante	1331	2025-06-17 13:15:36.016556
226	ristorante kemonia	329 363 4731	piazzaborsa@piazzaborsa.it	https://ristorantekemonia.it/	Via Porta di Castro, 4,90134 Palermo PA	\N	https://www.facebook.com/p	Ristorante	77	2025-06-17 13:15:36.016556
227	Trattoria Il Fiaschetto	329 348 8467	\N	\N	Piazza Generale Antonio Cascino, 19,90142 Palermo PA	\N	\N	Ristorante	425	2025-06-17 13:15:36.016556
228	Focacceria Romano	329 336 8917	\N	https://www.facebook.com/Focacceria-Romano-1158110214218295/	Via Perpignano, 186,90135 Palermo PA	\N	\N	Ristorante da asporto;Ristorante	224	2025-06-17 13:15:36.016556
229	Sikulo Al Volo	329 164 2324	f.megna@kpsfactory.com	https://sikulo.it/asporto-domicilio/	Via Giacomo Cusmano, 57,90141 Palermo PA	https://www.instagram.com/sikulo_bistrot	https://www.facebook.com/sikuloumoriesapori	Ristorante	76	2025-06-17 13:15:36.016556
230	Kfc	329 116 9897	\N	https://www.kfc.it/	Via Filippo Pecoraino,90124 Palermo PA	https://www.instagram.com/kfc_italia	https://www.facebook.com/kfcitalia	Ristorante;Specialità pollo;Ristorante di ali di pollo;Fast food;Ristorante da asporto	167	2025-06-17 13:15:36.016556
231	Cotto e Bollito	328 976 1875	\N	\N	Via Mira Giovanni, 7,90134 Palermo PA	\N	\N	Ristorante di pesce	549	2025-06-17 13:15:36.016556
232	Flor Restaurant	328 823 0655	\N	\N	Via Sammartino, 142,90141 Palermo PA	\N	\N	Ristorante	149	2025-06-17 13:15:36.016556
233	Al Top Bistrot	328 715 0618	g_balsano12@icloud.com	https://www.altopbistrot.it/	Via del Vespro, 114,90127 Palermo PA	\N	https://www.facebook.com/Ristorante-TOP-499265120281242	Diner;Bar;Servizio di catering;Ristorante	22	2025-06-17 13:15:36.016556
234	Le Antiche Mura Il Bistrot	328 499 1250	\N	\N	Via Michele Miraglia, 30,90139 Palermo PA	\N	\N	Ristorante	39	2025-06-17 13:15:36.016556
235	Wagashi	328 222 3500	\N	\N	Piazza Unità d'Italia, 10,90144 Palermo PA	\N	\N	Ristorante di sushi;Ristorante di pesce	1377	2025-06-17 13:15:36.016556
236	Bisso Bistrot Quattro Canti	328 131 4595	\N	http://bissobistrot.it/	Via Maqueda, 172A,90134 Palermo PA	https://www.instagram.com/bissobistrot	https://www.facebook.com/bissobistrot	Bistrò;Bar;Locale specializzato in cocktail;Ristorante;Ristorante siciliano	3937	2025-06-17 13:15:36.016556
237	L'Angolo Gastronomico	328 003 9869	\N	\N	C.so Calatafimi, 192,90129 Palermo PA	\N	\N	Ristorante	154	2025-06-17 13:15:36.016556
238	Ristorante pizzeria Civoleva	327 946 5985	\N	\N	Via Messina Marine, 124,90123 Palermo PA	\N	\N	Pizzeria;Ristorante italiano;Ristorante di pesce	177	2025-06-17 13:15:36.016556
239	Ristorante ghanese B&D Afro	327 831 4315	\N	\N	Via Oreto, 5,90127 Palermo PA	\N	\N	Ristorante	26	2025-06-17 13:15:36.016556
240	Doba restaurant and terrace	327 766 1682	info@dobarestaurant.it,amministrazione@dobarestaurant.it	https://www.dobarestaurant.it/	Via Bara All'Olivella, 78,90133 Palermo PA	https://www.instagram.com/dobarestaurantandterrace	\N	Ristorante italiano	190	2025-06-17 13:15:36.016556
241	Yuki Sushi	327 717 7393	\N	https://www.yukisushi.restaurant/yuki-sushi-palermo/	Via Galileo Galilei, 10,90145 Palermo PA	\N	\N	Ristorante di sushi	2112	2025-06-17 13:15:36.016556
242	La bottega dello street food	327 688 9173	\N	\N	Piazza Barbarino Costanzo, 56,90129 Palermo PA	\N	\N	Ristorante	3	2025-06-17 13:15:36.016556
243	Osteria Nanna Mica - Cucina Siciliana & Cocktail Bar	327 644 7805	nannamica@libero.it	https://www.osterianannamica.com/	Via del Noviziato, 7,90134 Palermo PA	https://www.instagram.com/osterianannamica	https://www.facebook.com/people	Ristorante	120	2025-06-17 13:15:36.016556
244	Osteria Al Casareccio	327 622 1144	\N	\N	Via Maccherronai, 47,90100 Palermo PA	\N	\N	Ristorante italiano	1621	2025-06-17 13:15:36.016556
245	Divino in gusto alla Magione	327 529 2207	2dristorazione@gmail.com	https://www.divinoingustoallamagione.it/	V. Sant'Euno, 7,90133 Palermo PA	https://www.instagram.com/divinoingustoallamagione,https://www.instagram.com/cookiescript	https://www.facebook.com/divinoingustoallamagione,https://www.facebook.com/CookieScript	Pizzeria;Locale specializzato in cocktail;Ristorante	554	2025-06-17 13:15:36.016556
246	Pizze Polli Uditore	327 498 2554	\N	\N	12/E Piazzetta Della Chiesa, Palermo, PA 90134,90145 Palermo PA	\N	\N	Ristorante italiano;Pizzeria	11	2025-06-17 13:15:36.016556
360	L'Artizzeria Di Murgo Dora	347 273 2410	\N	\N	Via Marconi, 88,98051 Barcellona Pozzo di Gotto ME	\N	\N	Pizzeria;Ristorante	84	2025-06-17 13:15:36.016556
247	Cucinamari	327 489 0991	\N	https://cucinamari.it/	Via E. Amari, 79,90139 Palermo PA	https://www.instagram.com/embed.js,https://www.instagram.com/cucinamari	https://www.facebook.com/cucinamari	Ristorante;Hamburger;Pizzeria	464	2025-06-17 13:15:36.016556
248	Brama	327 334 8569	info@bramacocktailcucina.it	https://bramacocktailcucina.it/	Via Giovanni Meli, 16,90133 Palermo PA	https://www.instagram.com/brama_cocktailcucina	https://www.facebook.com/profile.php?id=61551346675502	Ristorante	223	2025-06-17 13:15:36.016556
249	Trattoria Tiracasciuni Palermo	327 289 9742	\N	https://trattoriatiracasciuni.it/	Via Colonna Rotta, 5,90134 Palermo PA	\N	\N	Ristorante siciliano	51	2025-06-17 13:15:36.016556
250	Trattoria Calessino	324 956 6811	\N	\N	Via Giovanni Naso, 5,90134 Palermo PA	\N	\N	Ristorante	1006	2025-06-17 13:15:36.016556
251	Trattoria da Salvo	324 899 8862	\N	https://social.quandoo.com/en/groups/trattoria-da-salvo-101481	Via Torremuzza, 28,90133 Palermo PA	\N	\N	Ristorante di pesce	670	2025-06-17 13:15:36.016556
252	Arco Antico	320 929 0748	\N	https://www.4menu.it/arcoantico/menu	C.so Calatafimi, 771,90129 Palermo PA	\N	\N	Pizzeria;Bar;Bistrò;Ristorante specializzato in colazioni;Locale specializzato in cocktail;Salumeria;Abbonamento di vino	657	2025-06-17 13:15:36.016556
253	Villa Epika	320 879 4839	\N	\N	Corso dei Mille, 976,90123 Palermo PA	\N	\N	Ristorante;Sala eventi	360	2025-06-17 13:15:36.016556
254	Le Mangiate di Sicilia	320 877 4119	arwebwork@gmail.com	https://www.arcompany.net/lemangiatedisicilia	Via Augusto Platen, 15,90145 Palermo PA	\N	https://www.facebook.com/Le-Mangiate-di-Sicilia-di-Gpp-Ficano-1403321546369100	Ristorante	853	2025-06-17 13:15:36.016556
255	I Capricci di Cristian	320 869 2012	\N	\N	Via Ruffo di Calabria, 20,90136 Palermo PA	\N	\N	Ristorante;Pizzeria	66	2025-06-17 13:15:36.016556
256	Le Tabarin	320 555 2362	\N	https://www.instagram.com/le_tabarin	Via Chiavettieri, 7,90133 Palermo PA	https://www.instagram.com/rsrc.php,https://www.instagram.com/le_tabarin,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante siciliano;Pub	459	2025-06-17 13:15:36.016556
257	Ristorante 131- ALIBI	320 405 2674	alibi@ristorante131.it,info@ristorante131.it	http://www.ristorante131.it/	Via della Libertà, 131,90143 Palermo PA	https://www.instagram.com/alibi_ristorante131	https://www.facebook.com/ristorante131alibi	Ristorante;Ristorante di pesce	311	2025-06-17 13:15:36.016556
258	Na Za' Nunzía	320 333 1042	\N	\N	Via Giuseppe Sergi, 14,90124 Palermo PA	\N	\N	Ristorante	22	2025-06-17 13:15:36.016556
259	Trattoria no zu Totó e niputi	320 236 1846	\N	https://www.instagram.com/fratelli_marchese	Via dei Candelai, 110,90134 Palermo PA	https://www.instagram.com/rsrc.php,https://www.instagram.com/fratelli_marchese,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante siciliano	1276	2025-06-17 13:15:36.016556
260	Osteria Pantelleria	320 149 5775	osteriapantelleria@gmail.com	https://www.osteriapantelleria.com/	Via Pantelleria, 24,90133 Palermo PA	https://www.instagram.com/osteriapantelleria	https://www.facebook.com/osteriapantelleria	Ristorante;Diner	308	2025-06-17 13:15:36.016556
261	MammaCristina Food&Relax	393 939 7330	ordini@mammacristina.com	https://www.mammacristina.com/	Contrada Carasi, 13,98066 Patti ME	https://www.instagram.com/mamma_cristina_foodandrelax	https://www.facebook.com/mammaCristinaFoodandRelax	Ristorante;Locanda	84	2025-06-17 13:15:36.016556
262	La Gallinella pronto cuoci	393 543 9920	\N	\N	Corso Umberto I, 565,98027 Roccalumera ME	\N	\N	Ristorante da asporto	7	2025-06-17 13:15:36.016556
263	Enoteca Wine Shop Il Calice dei Nobili	393 441 9209	\N	\N	Via Naxos, 211,98035 Giardini-Naxos ME	\N	\N	Ristorante;Negozio di liquori;Negozio di vini;Enoteca	12	2025-06-17 13:15:36.016556
264	Oblio Drink & Food	393 196 8433	\N	https://instagram.com/oblio_milazzo?igshid=YmMyMTA2M2Y=	Via Giacomo Medici, 29,98057 Milazzo ME	https://www.instagram.com/rsrc.php,https://www.instagram.com/oblio_milazzo,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante;Gastronomia	80	2025-06-17 13:15:36.016556
265	Sharaba	392 692 8534	\N	\N	Piazza Libertà, 4,98051 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante;Organizzatore di eventi;Enoteca	110	2025-06-17 13:15:36.016556
266	Frontemare Lido Di Naxos	392 624 5218	info@lidodinaxos.com	https://www.lidodinaxos.com/	Via Schisò,98035 Giardini-Naxos ME	\N	https://www.facebook.com/lidodinaxos	Ristorante	1032	2025-06-17 13:15:36.016556
267	Pizzeria Trattoria Da Mirabile	392 451 8622	\N	\N	Via Benedettina Inferiore, 62,98050 Terme ME	\N	\N	Pizzeria;Ristorante	293	2025-06-17 13:15:36.016556
268	Ristorante L'orologio	392 000 0068	salvopellegrino70@icloud.com,info@ristorantelorologio.it	https://ristorantelorologio.it/	Via Don Giovanni Bosco, 37A,98039 Taormina ME	https://www.instagram.com/ristorante_lorologio_taormina	https://www.facebook.com/ristorantelorologiotaormina,https://www.facebook.com/lorologiotaormina	Ristorante	154	2025-06-17 13:15:36.016556
269	Zero Gradi Ristorante Loungebar	389 999 0682	\N	\N	Via Cosenz, 1,98076 Sant'Agata di Militello ME	\N	\N	Ristorante	36	2025-06-17 13:15:36.016556
270	Pizza Rustici Godo'	389 909 3826	\N	\N	98051 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante	29	2025-06-17 13:15:36.016556
271	L'Artista restaurant	389 842 8113	\N	\N	98074 Naso ME	\N	\N	Ristorante	117	2025-06-17 13:15:36.016556
272	Domino Torrenova - Ristorante Pizzeria Sushi Bar	389 805 9464	\N	https://dominotorrenova.it/	Via Giuseppe Mazzini, 61,98070 Torrenova ME	https://www.instagram.com/dominotorrenova	https://www.facebook.com/dominobeachtorrenova	Ristorante;Pizzeria	70	2025-06-17 13:15:36.016556
273	Ristorante Mammafausa	389 781 8022	\N	\N	Vicolo Tindari, sn,98066 Patti ME	\N	\N	Ristorante	203	2025-06-17 13:15:36.016556
274	Wanted Pub	389 686 1705	\N	https://www.wantedpubcapodorlando.com/	Via del Commercio, 8,98071 Capo d'Orlando ME	\N	\N	Ristorante;Pub	276	2025-06-17 13:15:36.016556
275	Jaaneta Lounge Bar	389 584 3234	\N	\N	Via Schisò, snc,98035 Giardini Naxos ME	\N	\N	Ristorante;Lounge;Bar	660	2025-06-17 13:15:36.016556
276	Isola Dei Sapori Ristorante Bar	389 560 9509	\N	https://www.facebook.com/Isola-Dei-Sapori-RistoBar-467369777087599/	Contrada Piana,98076 Sant'Agata di Militello ME	\N	\N	Ristorante;Bar	40	2025-06-17 13:15:36.016556
277	Gianfranco'S Steak House	389 544 5719	\N	https://www.facebook.com/Steak-House-di-Molino-Gianfranco-548464228923513/	Via Francavilla, 42/A,98039 Trappitello ME	\N	\N	Diner;Ristorante	477	2025-06-17 13:15:36.016556
278	Ristorante Bar Paiper	389 510 4704	\N	\N	Via Andrea Doria,98071 Capo d'Orlando ME	\N	\N	Ristorante;Bar	161	2025-06-17 13:15:36.016556
279	Trattoria da Carmelo	389 272 7331	\N	\N	Via del Piave, 110,98071 Capo d'Orlando ME	\N	\N	Ristorante	30	2025-06-17 13:15:36.016556
280	Eat It	389 238 7055	\N	http://www.eatitfamily.com/	Piazza Giuseppe Garibaldi, 7,98071 Capo d'Orlando ME	\N	\N	Hamburger;Bar;Caffè;Locale specializzato in cocktail;Ristorante di döner kebab;Friggitoria di pollo da asporto;Ristorante hawaiano;Pokè bar;Ristorante di shawarma	267	2025-06-17 13:15:36.016556
281	Grotte Beach	389 101 3881	\N	https://m.facebook.com/grottebeachmongiove/	Via Grotte,98066 Patti ME	\N	\N	Ristorante;Organizzatore di eventi;Giardino;Bar;Riserva naturale	1424	2025-06-17 13:15:36.016556
282	U' Schiticchiu	388 921 9660	\N	\N	Via Nino Bixio,98057 Milazzo ME	\N	\N	Ristorante;Ristorante di pesce	23	2025-06-17 13:15:36.016556
283	Kingu Sushi	388 865 6065	\N	https://facebook.com/SushiKingu8	Città metropolitana di Messina, Sant'Agata di Militello,Via Cosenz,邮政编码: 98076	\N	\N	Ristorante di sushi	408	2025-06-17 13:15:36.016556
285	Il Rosmarino ristotipico	388 605 0739	info@ilrosmarino.com	http://www.ilrosmarino.com/	Via Carlo Alberto dalla Chiesa, 222,98064 Librizzi ME	https://www.instagram.com/https,https://www.instagram.com/ristotipicoilrosmarino	https://www.facebook.com/ilrosmarinolibrizzi	Ristorante	267	2025-06-17 13:15:36.016556
286	Il Chiosco Dei Sapori	388 566 8036	\N	https://www.instagram.com/il_chioscodeisapori?igsh=MXNjZTRiYTJkbmx1Zg%3D%3D&utm_source=qr	Via Monsignor Pullano,98066 Patti ME	https://www.instagram.com/rsrc.php,https://www.instagram.com/il_chioscodeisapori,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante	\N	2025-06-17 13:15:36.016556
287	Joe - Chef at Home	388 495 7301	\N	\N	Piazza S. Domenico, 2,98066 Patti ME	\N	\N	Ristorante	2	2025-06-17 13:15:36.016556
288	Hamuri hamburgeria steakhouse made in sicily	388 461 1625	\N	http://hamuri.it/	150 metri dall'imbarco aliscafi,Via Ammiraglio Luigi Rizzo, 20,98057 Milazzo ME	\N	\N	Hamburger;Birreria;Ristorante;Steakhouse;Ristorante di sushi	345	2025-06-17 13:15:36.016556
289	Ristorante Borgo Murauto	388 397 1488	\N	http://www.borgomurauto.it/	C.da Murauto,98060 Salinà ME	\N	\N	Ristorante;Ristorante italiano;Ristorante di pesce	165	2025-06-17 13:15:36.016556
290	Nunziatina Ristorante	388 125 7275	info@nunziatinataormina.it	https://www.nunziatinataormina.it/	Via Roma, 12,98039 Taormina ME	https://www.instagram.com/nunziatinataormina	https://www.facebook.com/nunziatinataormina	Ristorante	200	2025-06-17 13:15:36.016556
291	Sapori di Halal Kebab di Kanteh	380 790 8089	\N	https://www.saporidihalalkebabdikanteh.it/	Via San Giovanni, 85,98051 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante di döner kebab	34	2025-06-17 13:15:36.016556
292	Pizz Art - Pizzeria e gastronomia locale	380 646 7747	\N	https://www.facebook.com/profile.php?id=100086494461780&__cft__[0]=AZXA7mlEz8D0JYVbXv0FBmEZOO7DhovAZ0P-KoHFt6HR-nrozbKj5KjpbmeDtS4OxK6SUrR65XZJ-TR_iEysyQrViqE9fjjqI1fi3tSVQBMQxyh3I6UATx6g8e5QZZwP5Whc8eo0-s2j2isvII6JVvmU&__tn__=-UK-R	Via Roma, 45,98071 Capo d'Orlando ME	\N	\N	Pizzeria;Gastronomia;Ristorante	63	2025-06-17 13:15:36.016556
293	Cento	380 503 1231	\N	https://www.facebook.com/profile.php?id=61568727235803	Piazza Merendino,98071 Capo d'Orlando ME	\N	\N	Ristorante siciliano	38	2025-06-17 13:15:36.016556
294	History ristorante pizzeria	380 103 0180	\N	\N	Via Stretto Marro,98050 Terme ME	\N	\N	Ristorante	19	2025-06-17 13:15:36.016556
295	Mari criu	379 285 1291	\N	\N	Lungomare Tysandros, 104,98035 Giardini-Naxos ME	\N	\N	Ristorante	22	2025-06-17 13:15:36.016556
296	Ristorante " Il Barcaiolo "	379 208 9564	infogarufi@yahoo.it	http://www.barcaiolo.altervista.org/	Via Castelluccio, 43,98039 Mazzarò ME	https://www.instagram.com/ilbarcaiologarufi,https://www.instagram.com/francesco.garufi.autore	\N	Ristorante;Ristorante italiano	784	2025-06-17 13:15:36.016556
297	New Central bar	379 206 8273	\N	https://www.facebook.com/Newcentralbar2021	Via Garibaldi, 7,98066 Patti ME	\N	\N	Ristorante;Agenzia di noleggio auto;Negozio di articoli da regalo;Pasticceria;Bar	51	2025-06-17 13:15:36.016556
298	Cafè Prestige	379 195 7234	\N	\N	Via Consolare Antica, 740,98071 Capo d'Orlando ME	\N	\N	Ristorante;Gastronomia;Pasticceria;Pub;Bar	\N	2025-06-17 13:15:36.016556
299	ristorante pizzeria - Materie prime	379 133 3873	\N	https://ristorantematerieprime.it/	Via Schisò, 243,98035 Giardini-Naxos ME	https://www.instagram.com/materieprime_giardininaxos	https://www.facebook.com/profile.php?id=61555453682853&#038;name=xhp_nt__fb__action__open_user,https://www.facebook.com/help/cookies	Ristorante di pesce;Pizzeria;Ristorante	95	2025-06-17 13:15:36.016556
300	Ristorante Pizzeria Amici Miei	379 101 1459	af5330580@gmail.com	https://www.amicimieicapodorlando.com/	Via del Piave, 95/C,98071 Capo d'Orlando ME	https://www.instagram.com/amicimiei_capodorlando	https://www.facebook.com/profile.php?id=100057360673099	Ristorante;Sala eventi;Servizio di catering;Pizzeria	741	2025-06-17 13:15:36.016556
301	MA sushi & locanda di mare Milazzo	377 597 7472	\N	\N	Vico del Pittore, 32,98057 Milazzo ME	\N	\N	Ristorante di sushi;Ristorante italiano	180	2025-06-17 13:15:36.016556
302	Maguro Sushi	377 376 9268	\N	https://www.instagram.com/maguro_sushi20/	Via Matteo Bellinvia, 12,98051 Barcellona Pozzo di Gotto ME	https://www.instagram.com/rsrc.php,https://www.instagram.com/maguro_sushi20,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante di sushi;Pokè bar;Sushi takeaway	69	2025-06-17 13:15:36.016556
303	La Corte di Nettuno - Ristorante - Pizzeria - Bar	377 368 2215	\N	\N	Via Trazzera Marina, 615,98071 Capo d'Orlando ME	\N	\N	Ristorante;Bar;Pizzeria	38	2025-06-17 13:15:36.016556
304	Il forchettone	377 317 7013	\N	\N	Lungomare Tysandros, 104,98035 Giardini-Naxos ME	\N	\N	Ristorante;Bar;Gastronomia;Pizzeria	92	2025-06-17 13:15:36.016556
305	CIAO - Dolce & Salato	377 311 8235	\N	\N	Via Caldà, 4,98051 Barcellona Pozzo di Gotto ME	\N	\N	Bar caffè;Locale specializzato in cocktail;Gastronomia;Gelateria;Ristorante per aperitivi	19	2025-06-17 13:15:36.016556
306	Lido La Romantica Di Bosco Salvatore & C. S.N.C.	377 081 5777	info@lidolaromantica.it	https://www.lidolaromantica.it/	Via Naxos,98035 Giardini-Naxos ME	https://www.instagram.com/lidolaromantica	https://www.facebook.com/lidolaromantica	Stabilimento balneare;Ristorante italiano;Chiosco;Pizzeria	1734	2025-06-17 13:15:36.016556
307	Baia del Soul	377 047 6043	info.milanoprogetti@gmail.com	https://www.baiadelsoul.it/	Lungomare Tysandros, 76,98035 Giardini-Naxos ME	https://www.instagram.com/baiadelsoul	https://www.facebook.com/people	Ristorante;Lounge	231	2025-06-17 13:15:36.016556
308	IL Molo Trattoria	376 268 3443	\N	\N	Via Longano, 141,98051 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante	3	2025-06-17 13:15:36.016556
309	Ristorante Don Diego	376 182 2182	\N	https://don-diego.eatbu.com/?lang=it	Lungomare Regina Margherita, 7,98035 Giardini-Naxos ME	\N	\N	Ristorante	169	2025-06-17 13:15:36.016556
310	Sky Rooftop Bar & Restaurant Taormina	376 025 7471	\N	https://www.skybartaormina.com/	Ingresso,Via Tommaso Fazzello, 45,98039 Taormina ME	https://www.instagram.com/skyrooftopbartaormina	https://www.facebook.com/SkyRooftopBar.Taormina	Ristorante;Locale specializzato in cocktail	302	2025-06-17 13:15:36.016556
311	Vecchio Palmento	376 022 4825	\N	\N	Via Lungomare Marchesana, 77,98050 Terme Vigliatore ME	\N	\N	Ristorante	282	2025-06-17 13:15:36.016556
312	Ristorante Al Torchio	370 324 6480	\N	https://m.facebook.com/ciccio978/?locale2=it_IT	Via Piave, 27,98057 Milazzo ME	\N	\N	Ristorante;Pizzeria	555	2025-06-17 13:15:36.016556
313	Lido Kamar - Restaurant & Wine-bar	370 307 0120	\N	\N	Lungomare Nauloco,98043 Venetico ME	\N	\N	Ristorante;Lounge;Pizzeria	98	2025-06-17 13:15:36.016556
314	Osteria Cotto&Mangiato	368 933 048	\N	\N	Viale Jannuzzo,98035 Giardini-Naxos ME	\N	\N	Ristorante	351	2025-06-17 13:15:36.016556
315	LA BAIA sala ricevimenti	366 870 4150	\N	http://www.labaiasalaricevimenti.com/	Via Sant'Antonio, 10,98057 Milazzo ME	\N	\N	Ristorante;Sala eventi	199	2025-06-17 13:15:36.016556
316	Da Lino Trattoria Sicilia Bedda	366 258 0407	villaconti22@legalmail.it	https://www.trattoriasiciliabedda.it/	b Viale Jannuzzo, 14,Viale Jannuzzo, 14 b,98035 Giardini-Naxos ME	https://www.instagram.com/explore,https://www.instagram.com/rsrc.php,https://www.instagram.com/rsrc	https://www.facebook.com/p	Ristorante	964	2025-06-17 13:15:36.016556
317	Fattoria del Tindari	366 244 0664	\N	\N	Via Valle Olivara SS113, 98060,Oliveri ME	\N	\N	Ristorante	257	2025-06-17 13:15:36.016556
361	Pappafico	347 174 6900	\N	\N	Via Francesco Crispi, 19,98057 Milazzo ME	\N	\N	Ristorante;Pizzeria	551	2025-06-17 13:15:36.016556
318	Kagura Ristorante di Sushi	366 224 8922	info@kagurasushi.it	https://kagurasushi.it/	Via Giuseppe Mazzini, 11,98048 Spadafora ME	https://www.instagram.com/kagura_sushi	https://www.facebook.com/kagurasushiristorante	Ristorante di sushi	262	2025-06-17 13:15:36.016556
319	+39 Pizza Burger & More	366 218 2685	\N	https://m.facebook.com/piu39pizzaburger/	Corso Umberto I, 390,98027 Roccalumera ME	\N	\N	Ristorante;Hamburger;Pizzeria	511	2025-06-17 13:15:36.016556
320	L'Uliveto by Medimare	353 355 1743	\N	\N	Via Messina Strada statale 118 a 50 metri da caselli Autostradali,98066 Patti ME	\N	\N	Pizzeria;Ristorante siciliano	5	2025-06-17 13:15:36.016556
321	Food Stories	353 200 6400	\N	\N	Via Umberto I, 197,98051 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante indiano	12	2025-06-17 13:15:36.016556
322	Ipanema Food & Drink	351 717 3817	\N	\N	Via Roma,98060 Oliveri ME	\N	\N	Ristorante	4	2025-06-17 13:15:36.016556
323	Chilogrammo Steak house Taormina	351 375 6224	hotmailsuport@gmail.com,mailsuport@gmail.com,info@chilogrammocatania.it	https://www.chilogrammotaormina.it/	Via Giardinazzo, 1,98039 Taormina ME	\N	https://www.facebook.com/help/cookies	Ristorante	17	2025-06-17 13:15:36.016556
324	MaiaLido	351 371 6714	\N	\N	Via Andrea Doria,98071 Capo d'Orlando ME	\N	\N	Ristorante;Bar;Stabilimento balneare	10	2025-06-17 13:15:36.016556
325	La Bettola	351 353 4176	\N	\N	Via Antonio Calderone, 30/G,98051 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante;Negozio di vini	19	2025-06-17 13:15:36.016556
326	Basilico Dolce Ristorante	351 257 0962	\N	\N	Via XX Luglio, 107,98057 Milazzo ME	\N	\N	Ristorante	1	2025-06-17 13:15:36.016556
327	Ristorante Sushi Wagashi Capo d’Orlando	351 210 9919	\N	\N	Via Trazzera Marina, 140,98071 Capo d'Orlando ME	\N	\N	Ristorante;Ristorante giapponese;Ristorante di sushi	244	2025-06-17 13:15:36.016556
328	WAGASHI	351 210 9919	\N	\N	Lungomare Luciano Ligabue, 107,98071 Capo d'Orlando ME	\N	\N	Ristorante asiatico	45	2025-06-17 13:15:36.016556
329	Agavos	351 072 0310	\N	\N	Via Nazionale,98066 Locanda ME	\N	\N	Ristorante	263	2025-06-17 13:15:36.016556
330	Alfa Asian Restaurant	350 964 3976	\N	\N	Via del Mare, 24,98051 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante	45	2025-06-17 13:15:36.016556
331	TOAST & TOAST	350 915 9934	\N	\N	Via del Piave, 62,98071 Capo d'Orlando ME	\N	\N	Paninoteca;Ristorante di döner kebab;Fast food;Hamburger;Negozio di kebab	35	2025-06-17 13:15:36.016556
332	Chèri - Ristorante - Bistrot - Champagne bar - Cocktail bar - Aperitivo - Capo d'Orlando	350 914 2533	\N	http://www.chericapodorlando.it/	Via Francesco Crispi, 9,98071 Capo d'Orlando ME	\N	\N	Ristorante;Bistrò;Locale specializzato in cocktail	72	2025-06-17 13:15:36.016556
333	Maxim Turrisi Restaurant	350 594 3557	\N	\N	Piazza Duomo, 32,98030 Castelmola ME	\N	\N	Ristorante	43	2025-06-17 13:15:36.016556
334	Ristorante Vento Di Scirocco - Taormina	350 522 3803	hello@themenectar.com	https://www.ristoranteventodiscirocco.it/	Via Nazionale, 45,98039 Taormina ME	\N	\N	Ristorante di pesce	25	2025-06-17 13:15:36.016556
335	KooDoò Ricevimenti	349 855 0132	\N	\N	Via Papa Giovanni XXIII, 25,98066 Patti ME	\N	\N	Ristorante;Ristorante di pesce	14	2025-06-17 13:15:36.016556
336	Vicolostretto	349 849 7118	\N	http://www.vicolostrettotaormina.it/	Vicolo Stretto, 6,98039 Taormina ME	\N	\N	Ristorante	49	2025-06-17 13:15:36.016556
337	SIMO RESTAURANT	349 783 7727	\N	https://www.facebook.com/sSimoRestaurant	VIA OLIVARELLA NAZIONALE,SS 113 Settentrionale Sicula, 132,98057 Milazzo ME	\N	\N	Ristorante;Pizzeria	627	2025-06-17 13:15:36.016556
338	Summer PUB	349 431 6662	\N	\N	Lungomare Nauloco, 12,98043 Venetico ME	\N	\N	Pizzeria;Stabilimento balneare;Ristorante di pesce	399	2025-06-17 13:15:36.016556
339	Istanbul Kebab halal food	349 429 0226	\N	\N	Via Naxos, 7,98035 Giardini-Naxos ME	\N	\N	Ristorante di döner kebab	29	2025-06-17 13:15:36.016556
340	Rendez Vous Restaurant & Pizza	349 328 4672	\N	\N	Via Umberto I°, 30,98063 Gioiosa Marea ME	\N	\N	Ristorante di pesce;Pizzeria;Steakhouse	177	2025-06-17 13:15:36.016556
341	Poldo	349 316 5286	\N	https://www.facebook.com/poldo.fastfood.brolo	Piazza Annunziata,98061 Brolo ME	\N	\N	Pub;Fast food;Ristorante da asporto;Paninoteca	396	2025-06-17 13:15:36.016556
342	Bellavista ristorante eventi	349 086 5527	\N	\N	Via faro, 1,98057 Milazzo ME	\N	\N	Ristorante	319	2025-06-17 13:15:36.016556
343	L'artigiano Del Sapore	349 083 8506	\N	\N	98066 Patti ME	\N	\N	Ristorante	3	2025-06-17 13:15:36.016556
344	Al piccolo ritrovo	349 063 5959	\N	\N	Via Cavaliere, 1,98051 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante americano	10	2025-06-17 13:15:36.016556
345	Mad Lounge Bar	348 814 4593	madloungebar2022@gmail.com	https://www.madloungebar.it/	Via Maio Mariano, 73/75,98057 Milazzo ME	https://www.instagram.com/madloungebar	https://www.facebook.com/madinsicilymilazzo,https://www.facebook.com/https	Ristorante;Produzione distillati e liquori;Locale notturno;Locale specializzato in cocktail;Ristorante per aperitivi	110	2025-06-17 13:15:36.016556
346	AmatoMare pescheria con cucina	348 587 6440	\N	\N	Via Ten. Col. Paolo Arcodaci, 76,98051 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante	114	2025-06-17 13:15:36.016556
347	Ristorante Pizzeria "La Ruota"	348 310 3511	\N	\N	Via Cairoli, 298,98051 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante;Ristorante italiano;Pizzeria	27	2025-06-17 13:15:36.016556
348	Ristorante Mokarta	347 996 5805	\N	\N	Via XX Settembre, 112,98066 Patti ME	\N	\N	Ristorante	158	2025-06-17 13:15:36.016556
349	Panineria da Poldo	347 963 3482	\N	\N	Via Giorgio Amendola, 53,98051 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante	25	2025-06-17 13:15:36.016556
350	NoStrano - Ristorante Gourmet	347 910 1093	\N	\N	Piazzale S. Francesco, 13,98057 Milazzo ME	\N	\N	Ristorante	81	2025-06-17 13:15:36.016556
351	Trattoria "Tutti ccà"	347 879 2458	tutticca@gmail.com	https://www.trattoriatutticcataormina.com/	Via Fratelli Ingegnere, 12,98039 Taormina ME	https://www.instagram.com/tutticca	https://www.facebook.com/trattoria.tutticca	Ristorante	736	2025-06-17 13:15:36.016556
352	B&B Villa Antonino	347 869 4783	\N	\N	Via Stracina, 20,98030 Giardini-Naxos ME	\N	\N	Ristorante;Bed & Breakfast;Residence;Love hotel;Hotel;Alloggio completo di servizi	134	2025-06-17 13:15:36.016556
353	Drinkami	347 783 5277	\N	\N	Piazza Libertà, 2,98051 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante;Bar;Servizio di catering;Diner	165	2025-06-17 13:15:36.016556
354	Panificio Manzella	347 777 0441	\N	https://www.facebook.com/panificio.manzella	Via Garibaldi, 25,98048 Spadafora ME	\N	\N	Fornaio;Ristorante da asporto;Fornaio all'ingrosso	272	2025-06-17 13:15:36.016556
355	Bedda Matri Bistrot - Capo d'orlando	347 651 0519	\N	\N	Via Consolare Antica, 324,98071 Capo d'Orlando ME	\N	\N	Ristorante siciliano;Caffetteria;Ristorante per aperitivi	146	2025-06-17 13:15:36.016556
356	Ristorante La Plaza	347 647 2173	info@ristolaplaza.com	http://www.ristolaplaza.com/	98054 Tonnarella ME	https://www.instagram.com/ristorantelaplaza	https://www.facebook.com/laplazaportorosa	Ristorante	195	2025-06-17 13:15:36.016556
357	Pizzeria La Tartaruga	347 605 6665	pizzerialatartaruga@libero.it	http://www.latartarugapizzeria.it/	S. Gregorio, 41,98071 Capo d'Orlando ME	\N	https://www.facebook.com/pizzeriatartaruga	Pizzeria;Sala eventi;Servizio di catering;Ristorante	60	2025-06-17 13:15:36.016556
358	Al Vicolo dei Capricci	347 452 0809	\N	\N	Vicolo del Canalaro Vecchio Traversa 4, 14,98035 Giardini Naxos ME	\N	\N	Ristorante	546	2025-06-17 13:15:36.016556
359	Ristorante Doribac	347 299 0275	\N	\N	Via Sant'Andrea,98051 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante	1	2025-06-17 13:15:36.016556
362	PierdeCat Sicilian Bistrò di Saglimbene Piero	347 082 9501	\N	\N	Via Sottotenente Leto, 12,98030 Castelmola ME	\N	\N	Ristorante	810	2025-06-17 13:15:36.016556
363	La Sirena Rooms Food Drink Rooftop	346 314 2822	prenotazioni@lasirenarooms.it	http://www.lasirenarooms.it/	Via Schisò, 36,98035 Giardini-Naxos ME	https://www.instagram.com/la_sirena_rooms,https://www.instagram.com/legal	https://www.facebook.com/La-Sirena-Rooms-Food-Drink-566171023480562	Ristorante;Bar;Bed & Breakfast;Locale specializzato in cocktail;Spazio per eventi;Pizzeria	693	2025-06-17 13:15:36.016556
364	FISH TASTING	345 943 6293	info@caravellosrvc.com	https://www.caravellosrvc.com/	Via S. Paolino, 2,98057 Milazzo ME	https://www.instagram.com/caravellosrvc,https://www.instagram.com/caravello_srvc,https://www.instagram.com/pescheriacaravello	https://www.facebook.com/Caravello-SRVC-1976662475713212,https://www.facebook.com/caravello.noleggi	Ristorante di pesce;Pescheria	946	2025-06-17 13:15:36.016556
365	Hotel Ristorante Maraba	345 681 8125	\N	https://hotel-maraba.migliorhotel.top/	Via Fiume, 19,98060 Falcone ME	\N	\N	Ristorante	86	2025-06-17 13:15:36.016556
366	Il Casale Trattoria Pizzeria	345 468 1983	\N	\N	Contrada Torrecandele,98076 Sant'Agata di Militello ME	\N	\N	Pizzeria;Ristorante	17	2025-06-17 13:15:36.016556
367	Ristorante La Tonnara Oliveri	345 410 5580	\N	\N	Villaggio La Tonnara,Via del Mare, 2,98060 Oliveri ME	\N	\N	Ristorante;Pizzeria;Location per matrimoni	51	2025-06-17 13:15:36.016556
368	Modì	345 092 8345	info@modiristorante.it	http://www.modiristorante.it/	Via Bucceri,98040 Torregrotta ME	https://www.instagram.com/modi_ristorante	https://www.facebook.com/modiristorantetorregrotta	Ristorante	339	2025-06-17 13:15:36.016556
369	Hotel Ristorante all'Antico Pozzo	345 010 8803	info@anticopozzocompany.it	http://www.anticopozzocompany.it/	Via Milite Ignoto, 67,98051 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante;Hotel	138	2025-06-17 13:15:36.016556
370	Sushi Lab	344 069 4573	sushilab.messina@gmail.com	https://www.sushi-lab.it/	Via Adige, 11,98051 Barcellona Pozzo di Gotto ME	https://www.instagram.com/sushilab_spinesante,https://www.instagram.com/sushilab.it	https://www.facebook.com/sushilab.it	Ristorante	208	2025-06-17 13:15:36.016556
371	Ristorante La Farfalletta	342 781 6663	\N	\N	Via Cosenz, 75,98076 Sant'Agata di Militello ME	\N	\N	Ristorante	3	2025-06-17 13:15:36.016556
372	Taverna Re Mare	342 729 2794	\N	https://www.facebook.com/tavernaremare/	Via IV Novembre, 68,98023 Furci Siculo ME	\N	\N	Ristorante di pesce;Pizzeria	590	2025-06-17 13:15:36.016556
373	La chiave del gusto	342 357 1173	\N	\N	Via Statale Oreto, 129/131,98040 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante;Pizzeria	355	2025-06-17 13:15:36.016556
374	Pura Vida	342 312 7086	ssaraspina@gmail.com	https://www.puravidaristorante.it/	Lungomare Regina Margherita, 151,98035 Giardini-Naxos ME	https://www.instagram.com/puravidaristorante	https://www.facebook.com/puravidagiardininaxos	Ristorante	311	2025-06-17 13:15:36.016556
375	Temakì Milazzo	342 310 9048	\N	\N	Via Massimiliano Regis, 15,98057 Milazzo ME	\N	\N	Ristorante di sushi;Locale specializzato in cocktail;Ristorante fusion;Ristorante di cucina mediterranea;Ristorante di cibi crudi	98	2025-06-17 13:15:36.016556
376	Ristorante Timalù	342 194 8241	\N	https://www.ristorantetimalu.it/	V. Nazionale, 20,98040 Torregrotta ME	\N	\N	Ristorante;Sala eventi;Organizzatore di eventi	224	2025-06-17 13:15:36.016556
377	Doria 66	342 007 2247	\N	\N	Via Andrea Doria, 66,98071 Capo d'Orlando ME	\N	\N	Ristorante	504	2025-06-17 13:15:36.016556
378	Ristorante La Bitta Sant'Agata di Militello	340 993 2966	\N	https://www.facebook.com/La-Bitta-Ristorante-2088595378033263/?ref=py_c	Viale Regione Siciliana,98076 Sant'Agata di Militello ME	\N	\N	Ristorante	12	2025-06-17 13:15:36.016556
379	Panineria Da Gabriele	340 839 1857	\N	\N	Via Kennedy, 411,98051 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante	108	2025-06-17 13:15:36.016556
380	Gallo Cedrone	340 677 6095	\N	\N	Via Alcide de Gasperi, 34,98030 Castelmola ME	\N	\N	Ristorante	709	2025-06-17 13:15:36.016556
381	Gustá Food&Drink	340 237 9903	\N	\N	Via Naxos, 281,98035 Giardini-Naxos ME	\N	\N	Paninoteca;Ristorante americano;Hamburger	248	2025-06-17 13:15:36.016556
382	Agrodolce - Restaurant & Drinks	340 225 6927	\N	\N	Via Francesco Crispi, 73,98057 Milazzo ME	\N	\N	Ristorante	12	2025-06-17 13:15:36.016556
383	Le Rocche	339 766 0242	\N	http://www.leroccheagriturismo.com/	Contrada Rocche, 1,98068 San Piero Patti ME	\N	\N	Ristorante;Agriturismo	218	2025-06-17 13:15:36.016556
384	Raya Taormina	339 718 0887	\N	https://rayataormina.com/	Piazzetta Paladini, Snc,98039 Taormina ME	\N	\N	Ristorante	176	2025-06-17 13:15:36.016556
385	Pizzeria Acqua e Farina	339 660 0789	acquaefarinamilazzo@gmail.com	https://www.acquaefarinamilazzo.com/	Via Antonino,Via Cumbo Borgia, 23,98057 Milazzo ME	https://www.instagram.com/acquaefarinamilazzo	https://www.facebook.com/acquaefarinamilazzo	Pizzeria;Ristorante	344	2025-06-17 13:15:36.016556
386	Kabuki Sushi & Noodles all you can eat/à la carte	339 622 5047	info@kabukisushi.it	https://www.kabukisushi.it/	Via del Piave, 145,98071 Capo d'Orlando ME	https://www.instagram.com/kabukisushinoodles	https://www.facebook.com/kabukisushinoodles	Ristorante giapponese;Ristorante di sushi	551	2025-06-17 13:15:36.016556
387	Osteria Ottocento	339 622 5047	\N	\N	Piazza Libertà,98051 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante	9	2025-06-17 13:15:36.016556
388	Navì Bistrot del Mare	339 590 6117	levalentinosrl@gmail.com	https://navibistrotdelmare.it/	Via Pietro Rizzo, 18,98035 Giardini-Naxos ME	https://www.instagram.com/_navibistrotdelmare_	https://www.facebook.com/navibistrotdelmare	Ristorante	82	2025-06-17 13:15:36.016556
389	Trattoria Za Pippina	339 421 3419	\N	\N	Via Cosenz, 195,98076 Sant'Agata di Militello ME	\N	\N	Ristorante	74	2025-06-17 13:15:36.016556
390	Tischi Toschi Taormina	339 364 2088	\N	http://www.tischitoschitaormina.com/	Vico Cuscona-Paladini, 98039,98039 Taormina ME	https://www.instagram.com/explore,https://www.instagram.com/rsrc.php,https://www.instagram.com/rsrc	https://www.facebook.com/pages	Ristorante siciliano;Ristorante italiano	630	2025-06-17 13:15:36.016556
391	Hostaria Don Ciccio	339 352 5425	\N	\N	Salita Castello, 14,98057 Milazzo ME	\N	\N	Ristorante	185	2025-06-17 13:15:36.016556
392	Trattoria Dionisio, Capo D’orlando	339 205 0243	\N	\N	Via Andrea Doria,98071 Capo d'Orlando ME	\N	\N	Ristorante	55	2025-06-17 13:15:36.016556
393	La Capricciosa - Rosticceria Focacceria	339 167 2704	\N	\N	Via Risorgimento, 72,98057 Milazzo ME	\N	\N	Ristorante	169	2025-06-17 13:15:36.016556
394	Pasto's Bistrot	338 866 0781	\N	\N	Via Messina,98071 Capo d'Orlando ME	\N	\N	Ristorante	172	2025-06-17 13:15:36.016556
395	Hosteria degli Artisti	338 810 7697	\N	\N	98030 Castelmola ME	\N	\N	Ristorante;Cucina italiana settentrionale;Pizzeria;Bar ristorante;Cucina italiana meridionale	\N	2025-06-17 13:15:36.016556
396	I Giardini di Babilonia, Restaurant in Taormina	338 698 7495	igiardini@babilonia.it	https://igiardinidibabilonia.com/	Via Timoleone, 10,98039 Taormina ME	https://www.instagram.com/giardinidibabilonia	https://www.facebook.com/igiardinidibabiloniataormina	Ristorante	465	2025-06-17 13:15:36.016556
397	Tonnara Beach Club	338 613 2226	\N	\N	Via Tono,98057 Milazzo ME	\N	\N	Ristorante	344	2025-06-17 13:15:36.016556
398	Capod’o restaurant fish & sushi	338 562 4022	\N	\N	Contrada Bagnoli,98071 San Gregorio-bagnoli ME	\N	\N	Ristorante	31	2025-06-17 13:15:36.016556
429	Aperinero	328 971 6336	\N	\N	Via Ammiraglio Luigi Rizzo, 28,98057 Milazzo ME	\N	\N	Ristorante	5	2025-06-17 13:15:36.016556
399	Polli alla brace Golosità di Lipari Daniela	338 426 2047	\N	http://www.polliallabrace.info/	Via Graziella Campagna,98057 Milazzo ME	\N	\N	Specialità pollo;Ristorante di ali di pollo;Negozio di pollame	217	2025-06-17 13:15:36.016556
400	Lido Paradise Beach	338 210 1128	lidoparadisebeach2003@gmail.com	https://leggimenu.it/menu/paradisebeachcapodorlando	Via Andrea Doria,98071 Capo d'Orlando ME	\N	\N	Ristorante di pesce;Stabilimento balneare;Ristorante di cucina mediterranea	421	2025-06-17 13:15:36.016556
401	Il circoletto	334 993 5528	\N	\N	SP148,98071 Capo d'Orlando ME	\N	\N	Ristorante;Sala eventi;Ristorante italiano;Pizzeria	294	2025-06-17 13:15:36.016556
402	la perla nera yachting	334 751 3706	\N	\N	Via Pozzo Perla, 119,98050 Barcellona Pozzo di Gotto ME	\N	\N	Agenzia viaggi;Agenzia di pubblicità;Noleggio barche;Ristorante siciliano	3	2025-06-17 13:15:36.016556
403	Yo Sushi Bar Restaurant	334 725 6390	\N	https://www.yosushi.it/	Via XX Luglio, 105,98057 Milazzo ME	https://www.instagram.com/yosushi.it	https://www.facebook.com/yosushi.it	Ristorante	457	2025-06-17 13:15:36.016556
404	CruDO' - Mordi il mare e bevi un drink	334 306 5083	\N	https://instagram.com/crudo_mordiilmare?igshid=ZDc4ODBmNjlmNQ==	Via Cumbo Borgia, 17,98057 Milazzo ME	https://www.instagram.com/rsrc.php,https://www.instagram.com/crudo_mordiilmare,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante di pesce;Bistrò;Locale specializzato in cocktail;Ristopub;Ristorante per aperitivi	190	2025-06-17 13:15:36.016556
405	Pizza Risto	334 257 6420	\N	\N	Via Sottogrotte, 5,98061 Brolo ME	\N	\N	Pizzeria;Ristorante	181	2025-06-17 13:15:36.016556
406	KING KEBABERIA	334 157 3032	\N	http://www.kingkebabberia.com/	Via Vittorio Veneto, 31,98071 Capo d'Orlando ME	\N	\N	Ristorante;Negozio di kebab	9	2025-06-17 13:15:36.016556
407	Dönner kebab(halal)	333 944 0260	\N	\N	Via Oliveto II,SS 113 Settentrionale Sicula, 167/155,98076 Sant'Agata di Militello ME	\N	\N	Ristorante di döner kebab;Fast food	6	2025-06-17 13:15:36.016556
408	Venè - Vineria - Enoteca - Aperitivi - Birreria - Spritz - Capo d'Orlando	333 899 1576	\N	\N	Via Messina, 29,98071 Capo d'Orlando ME	\N	\N	Ristorante per aperitivi;Birreria;Enoteca;Negozio di vini	109	2025-06-17 13:15:36.016556
409	Monilia del Casale Food e Relax	333 765 3355	info@moniliadelcasale.com	http://www.moniliadelcasale.com/	Località Casale, 2,98065 Montalbano Elicona ME	\N	https://www.facebook.com/moniliadelcasale	Ristorante;Sala eventi;Bed & Breakfast;Diner;Agriturismo	107	2025-06-17 13:15:36.016556
410	Il Covo dello zio Sam	333 600 3048	\N	https://instagram.com/_ilcovodelloziosamm?igshid=MmIzYWVlNDQ5Yg==	Via Case Nuove Russo,98066 Case Nuove Russo ME	https://www.instagram.com/rsrc.php,https://www.instagram.com/_ilcovodelloziosamm,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante italiano	56	2025-06-17 13:15:36.016556
411	Ristorante Kuttigghiu Taormina	333 476 9201	sonialeonardo@icloud.com	https://www.kuttigghiu.com/	Vico C di,Via di Giovanni, 5,98039 Taormina ME	https://www.instagram.com/kuttigghiu	https://www.facebook.com/Kuttigghiu	Ristorante	934	2025-06-17 13:15:36.016556
412	Il Sarchiapone	333 431 5749	\N	https://www.facebook.com/Il-Sarchiapone-337626229679418/	Via Cairoli Fratelli, 6,98071 Capo d'Orlando ME	\N	\N	Ristorante di pesce;Sala eventi;Servizio di catering;Ristopub;Ristorante	282	2025-06-17 13:15:36.016556
413	Pizza & Sfizi - Pizzeria - Capo d'Orlando	333 372 9779	\N	https://pizzaesfizicapodorlando.it/	Piazza Duca degli Abruzzi, 28,98071 Capo d'Orlando ME	\N	\N	Pizzeria;Hamburger;Negozio di kebab;Pizzeria a domicilio;Pizza da asporto;Ristorante;Paninoteca	1569	2025-06-17 13:15:36.016556
414	Mk Puccia "Trattoria-Pizzeria-Bar"	333 215 6038	\N	\N	Via Carlo Alberto Dalla Chiesa,98070 Rocca di Capri Leone ME	\N	\N	Ristorante;Pizzeria	112	2025-06-17 13:15:36.016556
415	CASTELLO PENSABENE	333 167 0928	info@castellopensabene.it	http://www.castellopensabene.it/	Via Torre,98053 Protonotaro ME	https://www.instagram.com/castellopensabene	https://www.facebook.com/CastelloPensabene	Ristorante;Sala eventi	454	2025-06-17 13:15:36.016556
416	RistoBar e Pizzeria Agua de Mar - Fraz.Mazzarò	333 144 9012	\N	\N	Via Nazionale, 232,98039 Taormina ME	\N	\N	Ristorante;Pizzeria	135	2025-06-17 13:15:36.016556
417	BOTTEGA DEI DUE MONTI	333 144 4597	\N	http://www.bottegadeiduemonti.it/	Via del Piave, 59,98071 Capo d'Orlando ME	https://www.instagram.com/bottegadeiduemonti	https://www.facebook.com/bottegadeiduemonti	Paninoteca;Fast food;Ristopub;Negozio di alimentari;Ristorante italiano;Brasserie;Ristorante siciliano;Ristorante per aperitivi;Negozio di vini	607	2025-06-17 13:15:36.016556
418	A Tinkitè	333 118 4298	\N	\N	Via Cosenz, 153a,98076 Sant'Agata di Militello ME	\N	\N	Bistrò;Ristorante di pesce;Ristorante per aperitivi;Tapas bar	152	2025-06-17 13:15:36.016556
419	Creperie NordSud	331 652 1980	info@creperienordsud.it	http://www.creperienordsud.it/	Lidolo di Brolo,Via Lungomare Ammiraglio Luigi Rizzo, 88,98061 Brolo ME	https://www.instagram.com/creperie_nordsud	https://www.facebook.com/CreperieNordSud,https://www.facebook.com/Creperia-NordSud-Brolo-160336664013156	Creperia;Birreria;Fast food;Ristopub;Stabilimento balneare;Ristorante;Paninoteca	335	2025-06-17 13:15:36.016556
420	Il Buongustaio di Princiotto Salvatore	331 585 1762	\N	\N	Via destra,Via Longano, 141,98051 Barcellona Pozzo di Gotto ME	\N	\N	Pizzeria;Ristorante italiano	52	2025-06-17 13:15:36.016556
421	Teatro44	331 274 1051	info@teatro44.it	http://www.teatro44taormina.it/	Via Iallia Bassia, 11,98039 Taormina ME	https://www.instagram.com/teatro44taormina	https://www.facebook.com/teatro44taormina	Ristorante	139	2025-06-17 13:15:36.016556
422	U pani Cunzatu da Marchisa	329 454 6523	\N	https://www.instagram.com/u_pani_cunzatu_da_marchisa/	Via Vittorio Veneto, 6,98071 Capo d'Orlando ME	https://www.instagram.com/rsrc.php,https://www.instagram.com/u_pani_cunzatu_da_marchisa,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante italiano	19	2025-06-17 13:15:36.016556
423	Agriturismo Serre	329 367 9809	dataprotectionoffice@booking.com,privacy.kr@booking.com,privacyrequests@booking.com,customer.service@booking.com	https://www.booking.com/Share-uBM4Xb	Contrada Serre, 14,98076 Sant'Agata di Militello ME	https://www.instagram.com/bookingcom	https://www.facebook.com/bookingcom	Ristorante;Agriturismo;Hotel	37	2025-06-17 13:15:36.016556
424	Ristorante Opera Prima	329 251 6280	palermoantonio1976@gmail.com	https://www.ristoranteoperaprima.it/	Lungomare IV Novembre, 15,98035 Giardini-Naxos ME	https://www.instagram.com/ristoranteoperaprima	https://www.facebook.com/ViaLungomareIVNovembre15GiardiniNaxos	Ristorante	325	2025-06-17 13:15:36.016556
425	Quinto "hamburgeria & stuzzicheria siciliana"	329 107 2962	\N	\N	ex Caffe Antico,Via San Gaetano, 4,98057 Milazzo ME	\N	\N	Ristorante;Bar;Birreria;Hamburger;Ristorante per aperitivi;Steakhouse	404	2025-06-17 13:15:36.016556
426	Ristorante Ethica Chef's Table and Garden	329 058 9640	info@ethicachefstable.it	https://www.ethicachefstable.it/	Via Costantino Patricio, 16,98039 Taormina ME	https://www.instagram.com/ethicachefstable	https://www.facebook.com/ethicachefstable	Ristorante;Ristorante italiano	203	2025-06-17 13:15:36.016556
427	Marilyn Milazzo	329 023 4985	\N	http://www.marilynmilazzo.it/	Via Tono, 11,98057 Milazzo ME	\N	\N	Ristorante;Discoteca;Pizzeria;Ristorante di pesce	443	2025-06-17 13:15:36.016556
428	Villa Hera	328 971 6336	\N	http://www.villahera.it/	Via Addolorata, 53/9,98057 Milazzo ME	\N	\N	Spazio per eventi;Ristorante di cucina mediterranea	821	2025-06-17 13:15:36.016556
430	Ristorante da Renato	328 914 9881	\N	\N	P.za Amedeo di Savoia,98066 Patti ME	\N	\N	Ristorante	11	2025-06-17 13:15:36.016556
431	Pescheria da Daniele	328 864 5449	\N	\N	Via Benedetto Brin, 8,98071 Capo d'Orlando ME	\N	\N	Pescheria;Fish and chips da portare via;Ristorante di pesce	95	2025-06-17 13:15:36.016556
432	Trattoria dei Portici	328 839 1921	mariagentile86@gmail.com	https://www.trattoriadeiportici.com/	Via B. Caputo, 50,98070 Torrenova ME	https://www.instagram.com/trattoriadeiportici86	https://www.facebook.com/Trattoria-Dei-Portici-102607884500765	Ristorante;Sala eventi;Servizio di catering;Ristorante italiano	155	2025-06-17 13:15:36.016556
433	Fattoria IL TRIS	328 776 5722	info@fattoriailtris.it	https://www.fattoriailtris.it/	C/da Fornace snc,98071 Mirto ME	\N	https://www.facebook.com/fattoriailtris	Ristorante;Fattoria;Fattoria didattica;Pizzeria	100	2025-06-17 13:15:36.016556
434	I Sapori Del Forno	328 617 1139	\N	\N	Via Pasubio, 59,98066 Mongiove ME	\N	\N	Ristorante	29	2025-06-17 13:15:36.016556
435	Spazio Fraranda - cucina e sfizi	328 609 5665	\N	\N	Piazza Francesco Lo Sardo, 4,98074 Naso ME	\N	\N	Ristorante	44	2025-06-17 13:15:36.016556
436	Ramon	328 461 9741	\N	https://www.facebook.com/profile.php?id=100063681573621	Via Sant'Anna, 21,98061 Brolo ME	\N	\N	Ristorante di pesce	493	2025-06-17 13:15:36.016556
437	Potter Premium Steaks	328 374 7874	\N	https://www.instagram.com/potter.cdo	Piazza Merendino, 30,98071 Capo d'Orlando ME	https://www.instagram.com/rsrc.php,https://www.instagram.com/potter.cdo,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Steakhouse;Specialità carne alla griglia;Ristorante;Ristorante vegetariano	169	2025-06-17 13:15:36.016556
438	Zanza Beach Club	328 306 0123	\N	https://m.facebook.com/zanzabeachclub/?locale2=it_IT	Spiaggia,98060 Zappardino ME	\N	\N	Stabilimento balneare;Discoteca;Bar caffè;Pub;Ristorante di pesce;Ristorante per aperitivi	197	2025-06-17 13:15:36.016556
439	Club Bocca di Rosa Roccalumera	328 265 5277	\N	https://www.facebook.com/Bocca-di-rosa-372586386430993/	Corso Umberto I, 23,98027 Roccalumera ME	\N	\N	Ristopub;Pub;Ristorante	249	2025-06-17 13:15:36.016556
440	Yuri Sushi Restaurant	328 252 8811	\N	https://uqr.to/1knkd	Via Cosenz, 26/B,98076 Sant'Agata di Militello ME	\N	\N	Ristorante giapponese	92	2025-06-17 13:15:36.016556
441	Dalle Fontana Ristorante	328 123 4095	mariarosafontana.luciaa@gmail.com	https://www.ristorantedallefontana.com/	Contrada Vallebruca, 1,98076 Sant'Agata di Militello ME	\N	https://www.facebook.com/ristorante.dalle.fontana	Ristorante;Diner	270	2025-06-17 13:15:36.016556
442	Ristorante La Pineta	327 567 4698	\N	\N	98060 Merca ME	\N	\N	Ristorante	57	2025-06-17 13:15:36.016556
443	Yuki Sushi Barcellona Pozzo di Gotto	327 494 1933	\N	https://www.yukisushi.restaurant/yuki-sushi-barcellona-pozzo-di-gotto/	Via Kennedy, 287,98051 Barcellona Pozzo di Gotto ME	\N	\N	Ristorante giapponese;Ristorante mandarino	454	2025-06-17 13:15:36.016556
444	Bukowski - Bistrot	327 394 8268	\N	\N	Piazza Inferrera,98070 Torrenova ME	\N	\N	Ristorante;Fast food;Hamburger;Pub;Ristorante di pesce;Ristorante di sushi	45	2025-06-17 13:15:36.016556
445	Bar Alfredo	327 354 9987	\N	\N	Corso Sicilia, 78,98040 Torregrotta ME	\N	\N	Bar;Servizio di catering;Ristorante per aperitivi	391	2025-06-17 13:15:36.016556
446	La ciurma della tartana	327 350 9926	\N	\N	Via Trazzera Marina, 140,98071 Capo d'Orlando ME	\N	\N	Ristorante	6	2025-06-17 13:15:36.016556
447	Ristorante Naguara Milazzo	327 345 4957	\N	http://www.naguaramilazzo.it/	Via Buccari, 2,98057 Milazzo ME	\N	\N	Ristorante;Steakhouse	226	2025-06-17 13:15:36.016556
448	Che bella pinsa"ta al bar Italia	327 019 6035	\N	https://social.quandoo.com/en/groups/che-bella-pinsa-ta-al-bar-italia-101849	V.Padre Giuseppe Seminara Parroco, 2/4,98035 Giardini-Naxos ME	\N	\N	Ristorante	410	2025-06-17 13:15:36.016556
449	BAR POKER DI S	327 001 0623	\N	\N	Via Ferrara, 43,98061 Brolo ME	\N	\N	Ristorante;Bar;Fornitore di alimenti e bevande per la ristorazione;Gastronomia;Ristorante per celiaci;Bar caffè;Paninoteca	22	2025-06-17 13:15:36.016556
450	Ristorante Rosso di Sera	320 818 6229	\N	\N	98035 Giardini Naxos ME	\N	\N	Ristorante	\N	2025-06-17 13:15:36.016556
451	Lido Ristorante Pizzeria Bar "Opposto"	320 623 8573	\N	https://m.facebook.com/pages/category/Pizza-Place/Op-Posto-Lido-Oasi-della-Piramide-1736703406622472/?locale2=it_IT#_=_	Via Lungomare Cristoforo Colombo, 20,98027 Roccalumera ME	\N	\N	Ristorante	56	2025-06-17 13:15:36.016556
452	Deja Vu Ristorante	320 411 1411	dejavu.banqueting@gmail.com	http://www.dejavubanqueting.com/	Contrada Saiatine, 4,98054 Furnari ME	https://www.instagram.com/qodeinteractive	https://www.facebook.com/QodeInteractive	Ristorante;Sala eventi;Servizio di catering	321	2025-06-17 13:15:36.016556
453	Museo della pasta	320 230 3901	\N	\N	Corso Umberto, 42,98039 Taormina ME	\N	\N	Ristorante	671	2025-06-17 13:15:36.016556
454	Horizon Milazzo	320 191 9900	info@horizonmilazzo.it,info@nomesito.com	https://www.horizonmilazzo.it/	Via Tono, 71,98057 Milazzo ME	https://www.instagram.com/horizonmilazzo	https://www.facebook.com/HorizonMilazzo	Ristorante;Bar;Spazio per eventi;Stabilimento balneare;Location per matrimoni	852	2025-06-17 13:15:36.016556
455	Stralè Trattoria	320 148 9158	\N	\N	Vico Pozzo di Faia,98074 Naso ME	\N	\N	Ristorante	5	2025-06-17 13:15:36.016556
456	Ristorante Pizzeria La Bussola	320 040 9951	\N	\N	Via Nazionale, 222,98060 Falcone ME	\N	\N	Pizzeria;Ristorante di pesce	408	2025-06-17 13:15:36.016556
457	Gramigna Resistenza Culinaria	393 969 3795	\N	https://instagram.com/gramigna_resistenzaculinaria?utm_medium=copy_link	Via Flaminia, 60,00196 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/gramigna_resistenzaculinaria,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante	188	2025-06-17 13:15:36.016556
458	Fello Mare	393 886 0439	\N	\N	Via dei Prati della Farnesina, 10,00135 Roma RM	\N	\N	Ristorante di pesce;Ristorante	245	2025-06-17 13:15:36.016556
459	Bushido Sushi Roma	393 528 8558	\N	https://www.bushidosushi.it/	Via Tagliamento, 30a,00198 Roma RM	\N	\N	Ristorante di sushi	36	2025-06-17 13:15:36.016556
460	Hostaria 110	393 514 3974	\N	http://facebook.com/hostaria110	Via Adolfo Ravà, 110,00142 Roma RM	\N	\N	Ristorante di pesce	285	2025-06-17 13:15:36.016556
461	PAST’ALÉ	392 872 4110	\N	\N	Via Domenico Morichini, 38,00161 Roma RM	\N	\N	Ristorante	41	2025-06-17 13:15:36.016556
462	Lo Scalino Ristorante Pizzeria Torrevecchia	392 864 7443	\N	\N	Via di Torrevecchia, 106a,00168 Roma RM	\N	\N	Ristorante;Pizzeria;Ristorante di pesce	577	2025-06-17 13:15:36.016556
463	fresh house	392 815 1451	\N	\N	Viale Eritrea, 34/a,00199 Roma RM	\N	\N	Ristorante;Negozio di frutta e verdura;Negozio di insalate pronte;Paninoteca	66	2025-06-17 13:15:36.016556
464	Osteria Della Vittoria	392 810 3935	\N	\N	Circonvallazione Clodia, 30/32/34,00195 Roma RM	\N	\N	Ristorante	42	2025-06-17 13:15:36.016556
465	Oma osteria moderna	392 764 1873	\N	https://www.instagram.com/oma_osteriamoderna?igsh=MnRrcTh6b2x1ZzV1	Via Costantino Maes, 78,00162 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/oma_osteriamoderna,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante italiano	30	2025-06-17 13:15:36.016556
466	Spazio Tiziano Roma: Ristorante Parioli	392 689 8276	info@spaziotizianoroma.it	http://www.spaziotizianoroma.it/	Viale Tiziano, 68,00196 Roma RM	https://www.instagram.com/spaziotiziano	https://www.facebook.com/spaziotizianosottoesopra	Ristorante	532	2025-06-17 13:15:36.016556
762	Sushi He	331 458 3288	\N	\N	V.le Regina Margherita, 168-174,00198 Roma RM	\N	\N	Ristorante giapponese;Ristorante fusion	407	2025-06-17 13:15:36.016556
467	Tiella e Panzerotti	392 674 0354	tiellaepanzerotti@gmail.com	https://www.tiellaepanzerotti.it/	Via Carlo Citerni, 15,00154 Roma RM	https://www.instagram.com/tiellaepanzerotti.official	https://www.facebook.com/Tiellaepanzerotti	Ristorante	573	2025-06-17 13:15:36.016556
468	Bar Marmorata	392 654 0198	\N	\N	Via Marmorata, 127,00153 Roma RM	\N	\N	Bar caffè;Ristorante per aperitivi	134	2025-06-17 13:15:36.016556
469	Trattoria Polese	392 526 7814	info@trattoriapolese.com	http://www.trattoriapolese.com/	Piazza Sforza Cesarini, 40,00186 Roma RM	https://www.instagram.com/trattoria_polese	https://www.facebook.com/TrattoriaPolese	Ristorante;Pizzeria	2337	2025-06-17 13:15:36.016556
470	Sweet King	392 469 6824	sweetkingcafe@gmail.com	http://www.sweetkingcafe.com/	Via Asmara, 64,00199 Roma RM	https://www.instagram.com/sweetkingcafe	https://it-it.facebook.com/sweetkingcafe	Caffè;Sala eventi;Ristorante specializzato in colazioni;Caffetteria;Sala da tè	190	2025-06-17 13:15:36.016556
471	I GELSI - Maneggio Restaurant	392 389 3370	\N	https://igelsi.eatbu.com/?lang=it	Via Enzo Musumeci Greco, 10,00139 Roma RM	\N	\N	Ristorante;Pizzeria	256	2025-06-17 13:15:36.016556
472	Solum Ristorante | Circo Massimo	392 367 4800	info@solumroma.it	http://www.solumroma.it/	Via Appia Antica, 16,00179 Roma RM	https://www.instagram.com/solum_roma	\N	Ristorante;Locale specializzato in cocktail;Discoteca	264	2025-06-17 13:15:36.016556
473	All In One	392 328 5320	segreteria@all-round.it	https://all-round.it/all-in-one/	Viale Don Pasquino Borghi, 96,00144 Roma RM	https://www.instagram.com/allinone_restaurantandcafe,https://www.instagram.com/allroundroma	https://www.facebook.com/AllRoundRoma	Ristorante;Ristorante con buffet;Bar caffè;Hamburger;Organizzatore di feste;Pasticceria;Pizzeria;Pizza da asporto	132	2025-06-17 13:15:36.016556
474	All In One	392 328 5320	segreteria@all-round.it	https://all-round.it/all-in-one/	Viale Don Pasquino Borghi, 96,00144 Roma RM	https://www.instagram.com/allinone_restaurantandcafe,https://www.instagram.com/allroundroma	https://www.facebook.com/AllRoundRoma	Ristorante;Ristorante con buffet;Bar caffè;Hamburger;Organizzatore di feste;Pasticceria;Pizzeria;Pizza da asporto	132	2025-06-17 13:15:36.016556
475	AMMU Cannoli Espressi Siciliani	392 285 2484	info@ammu.eu	http://www.ammu.eu/	Viale Libia, 164,00199 Roma RM	https://www.instagram.com/Ammucannoli,https://www.instagram.com/ammucannoli	https://www.facebook.com/ammucannoliespressisiciliani	Pasticceria;Caffetteria;Negozio di dolciumi;Negozio di prodotti alimentari per gourmet;Gelateria;Ristorante siciliano;Enoteca	199	2025-06-17 13:15:36.016556
476	Fort Apache Capannelle	392 214 6605	\N	http://www.fortapacheitalia.it/	Via delle Capannelle, 104,00178 Roma RM	\N	\N	Ristorante;Pizzeria;Steakhouse	1864	2025-06-17 13:15:36.016556
477	Gradisca - Griglieria con cucina a modo mio	392 107 9725	info@gradiscaroma.it	https://www.gradiscaroma.it/	Via del Fontanile Anagnino, 121,00118 Roma RM	https://www.instagram.com/gradiscamorena	https://www.facebook.com/gradiscapub,https://www.facebook.com/policies	Ristorante;Specialità carne alla griglia;Pizzeria;Paninoteca	506	2025-06-17 13:15:36.016556
478	THE LOFT	392 093 5283	\N	https://wa.me/393920935283	Via Leone IV, 34,00192 Roma RM	https://www.instagram.com/whatsapp	https://www.facebook.com/brand,https://www.facebook.com/business	Bistrò;Ristorante	1060	2025-06-17 13:15:36.016556
479	Il Marchese del grill	392 016 0998	\N	https://www.facebook.com/ilmarchesedelgrill.it	Via della Folgarella, 85,00043 Ciampino RM	\N	\N	Ristorante;Ristorante italiano	814	2025-06-17 13:15:36.016556
480	CHITA SRLS	391 792 8941	\N	\N	Via Andrea Meldola, 157,00143 Roma RM	\N	\N	Ristorante italiano	\N	2025-06-17 13:15:36.016556
481	Quel che c’è laboratorio Di Cucina	391 778 6748	\N	\N	Via Torino, 129,00184 Roma RM	\N	\N	Ristorante	1409	2025-06-17 13:15:36.016556
482	AllAlberone - Cucina con Cantina	391 712 7198	info@allalberone.it	http://www.allalberone.it/	Via Francesco Valesio, 5,00179 Roma RM	https://www.instagram.com/allalberone	https://www.facebook.com/allalberone	Ristorante	266	2025-06-17 13:15:36.016556
483	Mediterraneo Ristorante e Giardino	391 705 3069	info@mediterraneorome.it	https://www.mediterraneorome.it/	Via Guido Reni, 4 A,00196 Roma RM	https://www.instagram.com/mediterraneomaxxi	https://www.facebook.com/mediterraneomaxxi	Ristorante italiano;Organizzatore di eventi	800	2025-06-17 13:15:36.016556
484	Terrazza Borromini	391 311 4523	prenotazioniterrazze@gmail.com	https://www.terrazzaborromini.com/	Via di Santa Maria dell'Anima, 30,00186 Roma RM	https://www.instagram.com/terrazzaborromini	https://www.facebook.com/terrazzaborromini	Ristorante italiano;Bar;Ristorante di cucina mediterranea	967	2025-06-17 13:15:36.016556
485	Celio Bistrot	389 999 2262	celiobistrot@gmail.com	https://celiobistrot.it/	Via Celimontana, 21,00184 Roma RM	\N	\N	Ristorante	365	2025-06-17 13:15:36.016556
486	Gallo Matto	389 837 9440	\N	\N	Via Cavour, 107,00184 Roma RM	\N	\N	Ristorante;Pizzeria	1229	2025-06-17 13:15:36.016556
487	KUXKATAN PIZZERIA E PUPUSERIA	389 628 0705	\N	https://www.facebook.com/profile.php?id=100092638518538	Via Latina, 134,00179 Roma RM	\N	\N	Ristorante salvadoregno	143	2025-06-17 13:15:36.016556
488	Road Mama Roma	389 625 0025	\N	\N	Viale Tito Labieno, 121,00174 Roma RM	\N	\N	Pizzeria;Specialità carne alla griglia;Hamburger;Ristorante italiano;Pizza da asporto;Pub;Ristorante;Ristorante romano;Paninoteca;Ristorante per aperitivi	1068	2025-06-17 13:15:36.016556
489	break time	389 568 8822	\N	\N	Via Lago Tana, 6,00199 Roma RM	\N	\N	Pizzeria;Hamburger;Ristorante italiano;Negozio di insalate pronte;Paninoteca	21	2025-06-17 13:15:36.016556
490	The Club Parco di Roma | Ristorante e Location Eventi Roma Nord	389 533 0817	info@theclubparcodiroma.it	https://theclubparcodiroma.it/	V. dei Due Ponti, 110,00189 Roma RM	https://www.instagram.com/theclub_parcodiroma,https://www.instagram.com/theclubparcodiroma	https://www.facebook.com/theclubparcodiroma,https://www.facebook.com/Theclubparcodiroma	Ristorante;Spazio per eventi;Location per matrimoni	37	2025-06-17 13:15:36.016556
491	Osteria Lecri	389 444 3174	\N	https://www.scoutmenu.it/dettagli-locale.php?id=1595#pills-tabContent	Via Bartolomeo Diaz, 36,00154 Roma RM	\N	\N	Ristorante	246	2025-06-17 13:15:36.016556
492	Devil's Chair	389 249 4825	\N	http://www.devilschairpubroma.it/	Via Tripolitania, 190,00199 Roma RM	\N	\N	Ristopub;Birreria;Hamburger;Pub irlandese;Ristorante	664	2025-06-17 13:15:36.016556
493	Collettivo Gastronomico Testaccio	389 248 8413	\N	https://social.quandoo.com/en/groups/collettivo-gastronomico-testaccio-104806	Largo Dino Frisullo, 1,00153 Roma RM	https://www.instagram.com/c.g.testaccio_hub	https://www.facebook.com/collettivogastronomicotestaccio	Ristorante	344	2025-06-17 13:15:36.016556
494	Halal Ristorante Bar	389 211 1330	\N	\N	Via Principe Amedeo, 297,00185 Roma RM	\N	\N	Ristorante	10	2025-06-17 13:15:36.016556
495	Pinoy Ristorante	388 933 5818	\N	\N	Via Gaeta, 21,00189 Roma RM	\N	\N	Ristorante filippino;Fast food	155	2025-06-17 13:15:36.016556
496	Dolce	388 864 6993	info@dolce-roma.com	http://www.dolce-roma.com/	Via Tripolitania, 4,00199 Roma RM	https://www.instagram.com/ristorantedolceroma,https://www.instagram.com/qodeinteractive	https://www.facebook.com/ristorantedolceroma,https://www.facebook.com/QodeInteractive	Ristorante	4511	2025-06-17 13:15:36.016556
497	La Piccola Trattoria da Me Garbatella	388 735 1364	\N	https://www.facebook.com/damepiccolatrattoria	Via Rocco da Cesinale, 8,00154 Roma RM	\N	\N	Ristorante	569	2025-06-17 13:15:36.016556
498	Gusto Perú	388 643 8663	\N	https://www.gustoperu.com/	Via Calatafimi, 11,00185 Roma RM	\N	\N	Ristorante peruviano;Ristorante	424	2025-06-17 13:15:36.016556
499	Cookstock	388 581 0945	info@cookstockroma.it,privacy@cookstockroma.it	http://www.cookstockroma.it/	Via Ignazio Persico, 24,00154 Roma RM	https://www.instagram.com/cookstock_ristorante_pizzeria	https://www.facebook.com/Cookstock.ristorante.pizzeria	Ristorante;Pizzeria a domicilio;Pizzeria	464	2025-06-17 13:15:36.016556
500	Alambicco	388 346 3272	\N	https://social.quandoo.com/en/groups/alambicco-roma-105534	Via Tronto, 8,00198 Roma RM	https://www.instagram.com/alambicco_roma	https://www.facebook.com/alambicco.rhumerie	Ristorante italiano	200	2025-06-17 13:15:36.016556
501	Tex Bar Roma	388 308 3664	\N	\N	Via Tuscolana, 1826,00173 Roma RM	\N	\N	Ristorante per aperitivi;Caffè	340	2025-06-17 13:15:36.016556
502	YaLùz	388 300 3091	info@yaluz.it	http://yaluz.it/	Box n.30 Mercato,Via di Santa Galla,00154 Roma RM	https://www.instagram.com//yaluz_roma	https://www.facebook.com/yaluzcucinadivicinato	Ristorante	477	2025-06-17 13:15:36.016556
503	Dacrì	388 247 0016	\N	https://instagram.com/dacri.tavolacalda?igshid=MzRlODBiNWFlZA==	Via Elio Chianesi, 96,00128 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/dacri.tavolacalda,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante;Bar;Caffetteria;Gastronomia;Gelateria;Bar caffè	298	2025-06-17 13:15:36.016556
504	Jin Zun 818 Chinese restaurant	388 103 4889	\N	\N	Via Colletta Pietro, 18,00179 Roma RM	\N	\N	Ristorante cinese;Ristorante di sushi	132	2025-06-17 13:15:36.016556
505	Pistoría - Pizzeria	388 078 1991	prenotazioni@pistoriaroma.it	https://linktr.ee/pistoriaroma	Via dei Tadolini, 12,00196 Roma RM	https://www.instagram.com/pistoria_roma	\N	Ristorante;Pizzeria	20	2025-06-17 13:15:36.016556
506	Pizza Mania 1989	380 795 7093	\N	\N	Circonvallazione Ostiense, 209,00154 Roma RM	\N	\N	Pizza da asporto;Pizzeria;Ristorante	25	2025-06-17 13:15:36.016556
507	RETROBOTTEGA	380 691 4759	\N	http://www.retro-bottega.com/	Via d'Ascanio, 26A,00186 Roma RM	https://www.instagram.com/retro_bottega	https://www.facebook.com/retrobottega4	Ristorante;Torrefazione;Enoteca	1040	2025-06-17 13:15:36.016556
508	Nero di Seppia Roma	380 685 7936	info@nerodiseppia.com	https://nerodiseppia.com/	Via Valdinievole, 61,00141 Roma RM	https://www.instagram.com/ristorantenerodiseppia,https://www.instagram.com/legal	https://www.facebook.com/116727798361485	Ristorante di pesce	373	2025-06-17 13:15:36.016556
509	Paraíso Sushi & Fish & Pokè	380 346 7775	\N	http://paraisosushiandfish.eatbu.com/	Viale Giustiniano Imperatore, 190,00145 Roma RM	\N	\N	Ristorante di sushi;Pokè bar;Ristorante di temaki	52	2025-06-17 13:15:36.016556
510	Er professore	380 241 5800	\N	\N	Piazza Attilio Pecile, 54,00154 Roma RM	\N	\N	Ristorante	27	2025-06-17 13:15:36.016556
511	La Bocca di Roma | Ristorante di Pesce con Crudi	380 147 0700	\N	http://www.laboccadiroma.it/	Via Federico Cesi, 68,00193 Roma RM	\N	\N	Ristorante	175	2025-06-17 13:15:36.016556
512	Graffiti Urban Bistrot	380 105 5484	info@warmthotel.it,privacy@warmthotel.it	http://www.warmthotel.it/hotel-con-ristorante-a-Roma-eur/graffiti-urban-bistrot	presso Warmthotel,Via Giuseppe Prezzolini, 5,00143 Roma RM	https://www.instagram.com/warmth_hotel_rome	https://www.facebook.com/warmthotel	Ristorante	26	2025-06-17 13:15:36.016556
513	Manis Bistrot | Pasticceria e Ristorante | Aperitivi | Specialty Coffee	379 299 5918	\N	\N	V. dei Due Ponti, 192 a,00189 Roma RM	\N	\N	Bistrò;Bar tabaccheria;Caffè;Caffetteria;Pasticceria;Ristorante;Ristorante per aperitivi	217	2025-06-17 13:15:36.016556
514	Bistro' al 133	379 174 1206	\N	\N	Via Emanuele Filiberto, 133,00185 Roma RM	\N	\N	Ristorante romano;Ristorante italiano	792	2025-06-17 13:15:36.016556
515	Osteria Romana	379 174 1206	\N	\N	Via Emanuele Filiberto, 137,00185 Roma RM	\N	\N	Ristorante	69	2025-06-17 13:15:36.016556
516	500 gr Brace & Burger	379 147 1059	\N	https://www.500gr.it/	Via Gaspare Gozzi, 45,00145 Roma RM	https://www.instagram.com/500gr_roma	\N	Ristorante	48	2025-06-17 13:15:36.016556
517	LEVEL PUB	379 134 9184	\N	\N	Piazzale delle Medaglie d'Oro, 11,00136 Roma RM	\N	\N	Ristorante;Birreria;Negozio di birra;Ristorante specializzato in colazioni;Locale specializzato in cocktail;Fast food;Hamburger;Pizzeria;Negozio di vini	80	2025-06-17 13:15:36.016556
518	Tex Mex House	379 134 9184	\N	\N	Via Seneca, 58,00136 Roma RM	\N	\N	Ristorante	1	2025-06-17 13:15:36.016556
519	Ristorante Civico 35	379 105 0010	\N	\N	Via del Teatro Pace, 35,00186 Roma RM	\N	\N	Ristorante	81	2025-06-17 13:15:36.016556
520	Sacco Segreto	377 837 4525	\N	http://www.facebook.it/saccosegreto	Via Santa Maria Ausiliatrice, 45,00181 Roma RM	\N	\N	Ristorante;Ristorante cinese	495	2025-06-17 13:15:36.016556
521	19Trentuno Pizza & Grill	377 548 1015	info@19trentuno.it,prenotazioni@19trentuno.it,20lasrlpizzeria@pec.it,lasrlpizzeria@pec.it,chianettaalessio@gmail.com	https://19trentuno.it/prenota-ora/	Via dei Genieri, 9,00143 Roma RM	https://www.instagram.com/19trentuno,https://www.instagram.com/policy	https://www.facebook.com/19trentuno,https://www.facebook.com/policy	Pizzeria;Specialità carne alla griglia;Ristorante	439	2025-06-17 13:15:36.016556
522	Nu' bijou	377 394 1176	sergio.iovino1@gmail.com	https://www.nubijou.it/	Circonvallazione Appia, 9,00179 Roma RM	https://www.instagram.com/nubijou2023	https://www.facebook.com/profile.php?id=100092506313856	Ristorante;Pub	109	2025-06-17 13:15:36.016556
523	La Taverna dei Quaranta	377 028 8044	latavernadeiquaranta@gmail.com,info@latavernadeiquaranta.com	https://www.latavernadeiquaranta.com/	Via Claudia, 24,00184 Roma RM	https://www.instagram.com/latavernadeiquaranta	https://www.facebook.com/taverna.dei.quaranta.ristorante.colosseo	Ristorante romano;Ristorante italiano;Pizzeria	1938	2025-06-17 13:15:36.016556
524	Il Segreto - Italian restaurant near the Vatican	376 192 0922	info@grandrestauranttheme.com	http://segretoristorante.com/	Via Candia, 71,00192 Roma RM	https://www.instagram.com/	https://www.facebook.com/	Ristorante italiano	1416	2025-06-17 13:15:36.016556
525	Affiano Bakery	376 007 2702	faffiano@gmail.com	https://sites.google.com/view/affianofiorentini/home	Via della Lucchina, 133,00135 Roma RM	\N	\N	Ristorante di cibo locale	\N	2025-06-17 13:15:36.016556
526	Severino Bakery	376 007 2499	\N	https://sites.google.com/view/severinogreco/home	Via Carmelo Maestrini, 116,00128 Roma RM	\N	\N	Ristorante di cibo locale	\N	2025-06-17 13:15:36.016556
527	Orsolina Roma	375 846 7010	\N	\N	Via S. Marino, 44,00198 Roma RM	\N	\N	Ristorante	23	2025-06-17 13:15:36.016556
528	K-GO	375 804 0920	\N	\N	Via Eleonora d'Arborea, 16,00162 Roma RM	\N	\N	Ristorante coreano;Fast food	24	2025-06-17 13:15:36.016556
529	Osteria Flaminio	375 788 4994	info@osteria-flaminio.it	https://www.osteria-flaminio.it/	Via Flaminia, 297,00196 Roma RM	https://www.instagram.com/osteriaflaminio	https://www.facebook.com/osteriaflaminio,https://www.facebook.com/policies	Ristorante	653	2025-06-17 13:15:36.016556
530	Babowls Pokeria	375 770 0534	\N	\N	Via Gabriello Chiabrera, 119,00145 Roma RM	\N	\N	Ristorante;Laboratorio	100	2025-06-17 13:15:36.016556
531	Byblos Restaurant Roma	375 745 4760	fedisrour5@gmail.com,info@localweb.it	http://byblosrestaurantroma.it/	Via Eurialo, 1e,00181 Roma RM	\N	\N	Ristorante libanese	357	2025-06-17 13:15:36.016556
532	Pastarmonica Roma	375 737 1663	\N	http://www.pastarmonica.it/	Viale Eritrea, 89b,00199 Roma RM	\N	\N	Ristorante;Negozio di pasta fresca	351	2025-06-17 13:15:36.016556
533	53 Untitled	375 715 0155	admin@untitledrestaurant.com,untitledrestaurant.roma@gmail.com	https://www.untitledrestaurant.com/	Via del Monte della Farina, 53,00186 Roma RM	https://www.instagram.com/53.untitled.restaurant	\N	Ristorante	578	2025-06-17 13:15:36.016556
534	Dal Bistroso	375 711 5413	info@dalbistrosotrattoria.it	https://www.dalbistrosotrattoria.it/	Via Antoniotto Usodimare, 16/18,00154 Roma RM	https://www.instagram.com/dalbistrosotrattoria	\N	Ristorante romano;Ristorante	90	2025-06-17 13:15:36.016556
535	Puro Bistrot	375 698 6567	\N	\N	Via di Santa Maria Goretti, 7,00199 Roma RM	\N	\N	Ristorante	27	2025-06-17 13:15:36.016556
536	Principia - Cibo Vivo	375 695 2840	\N	\N	Via Ostiense, 457,00144 Roma RM	\N	\N	Ristorante vegetariano	\N	2025-06-17 13:15:36.016556
537	B-Locale Wine Bar - Enoteca e Cucina	375 673 0452	blocaleroma@gmail.com	https://blocale.it/	Via Ignazio Giorgi, 21/23,00162 Roma RM	https://www.instagram.com/blocaleroma,https://www.instagram.com/o1	https://www.facebook.com/blocaleroma	Ristorante;Locale specializzato in cocktail;Enoteca	96	2025-06-17 13:15:36.016556
538	I Goliardi Roma	375 614 6292	\N	\N	Via Sardegna, 28,00187 Roma RM	\N	\N	Ristorante	461	2025-06-17 13:15:36.016556
539	Su.Go Bistrot	375 612 6928	\N	https://www.instagram.com/su.go_appiolatino/?igshid=YmMyMTA2M2Y=	Via Latina, 77C,00179 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/su.go_appiolatino,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Bistrò;Ristorante	96	2025-06-17 13:15:36.016556
540	Morbido	375 584 7399	info@morbidoburger.it	http://morbidoburger.it/	Via Sestio Calvino, 162,00174 Roma RM	https://www.instagram.com/morbidoburger	https://www.facebook.com/morbidoburger	Ristorante;Birreria;Locale specializzato in cocktail;Hamburger;Pub;Steakhouse	1931	2025-06-17 13:15:36.016556
541	Roma 70 Summer Village	375 547 8995	\N	http://www.romasettanta.it/	Via dell'Automobilismo, 202,00142 Roma RM	\N	\N	Ristorante;Festival	710	2025-06-17 13:15:36.016556
542	Kytchen	375 529 1824	contact@mysite.com,info@kytchen.it	http://www.kytchen.it/	Via Bellinzona, 23,00198 Roma RM	https://www.instagram.com/kytchen.it	\N	Ristorante	48	2025-06-17 13:15:36.016556
543	Alesse Rosticceria	373 801 9965	\N	\N	Viale Eritrea, 18,00199 Roma RM	\N	\N	Pizza da asporto;Pizzeria;Ristorante	103	2025-06-17 13:15:36.016556
544	Magnebevo e sto a Ostiense	373 721 0952	\N	http://www.magnebevo-ostiense.org/	Via Ostiense, 193,00154 Roma RM	\N	\N	Ristorante;Locale specializzato in cocktail	625	2025-06-17 13:15:36.016556
545	Le Terrazze al Colosseo	371 576 9886	info@leterrazzealcolosseo.it	https://www.leterrazzealcolosseo.it/	Via Capo d'Africa, 54,00184 Roma RM	https://www.instagram.com/le_terrazze_al_colosseo	https://www.facebook.com/leterrazzealcolosseo	Ristorante italiano;Sala eventi;Locale specializzato in cocktail;Bar caffè;Organizzatore di eventi;Hotel;Terrazza panoramica;Organizzatore di feste;Ristorante per aperitivi;Location per matrimoni	417	2025-06-17 13:15:36.016556
546	LaFraschetta374	371 414 8394	info@lafraschetta374.it	http://www.lafraschetta374.it/	Via di Tor Pagnotta, 374,00143 Roma RM	https://www.instagram.com/lafraschetta374	https://www.facebook.com/lafraschettaditorpagnotta374	Ristorante	572	2025-06-17 13:15:36.016556
547	BIO PARK Restaurant	371 300 1983	\N	\N	Via Luigi Chiarini, 1,00128 Roma RM	\N	\N	Ristorante;Pizzeria	623	2025-06-17 13:15:36.016556
548	Palma Pokè	371 178 9931	info@example.com,support@example.com	http://palmapoke.it/	V.le Leonardo da Vinci, 264,00145 Roma RM	https://www.instagram.com/palmapoke.original	https://www.facebook.com/palmapoke	Ristorante hawaiano;Sushi takeaway	608	2025-06-17 13:15:36.016556
549	Parco Appio	371 144 2214	info@parcoappio.it	http://www.parcoappio.it/	Via dell'Almone, 105,00179 Roma RM	https://www.instagram.com/parcoappio	https://www.facebook.com/parcoappio	Ristorante;Bar;Birreria all'aperto;Pizzeria	4183	2025-06-17 13:15:36.016556
550	Il Pollotto	370 370 5615	info@ilpollotto.com	https://www.ilpollotto.com/menu-roma/	Via Gino Capponi, 66,00179 Roma RM	https://www.instagram.com/il.pollotto	https://www.facebook.com/profile.php?id=100094314111481	Ristorante argentino;Gastronomia	253	2025-06-17 13:15:36.016556
551	Shiso Restaurant	366 991 2190	\N	http://www.shisorestaurant.it/	Via Fabrizio Luscino, 70,00174 Roma RM	\N	\N	Ristorante fusion asiatico;Ristorante giapponese;Ristorante di sushi;Sushi takeaway	378	2025-06-17 13:15:36.016556
552	La Fraschetta di Barbablù	366 545 7527	\N	https://social.quandoo.com/en/groups/La%20Fraschetta%20di%20Barbabl%C3%B9	Via Montebello, 27,00185 Roma RM	\N	https://www.facebook.com/Barbabl	Ristorante romano	1565	2025-06-17 13:15:36.016556
553	Domò Sushi Roma	366 457 6219	\N	http://www.domosushi.it/	Via Novara, 21,00198 Roma RM	\N	\N	Ristorante di sushi;Ristorante giapponese;Ristorante di pesce;Sushi takeaway	9139	2025-06-17 13:15:36.016556
554	Pantarei by Franca Foffo Food	366 382 0804	\N	\N	Via Sebino, 24/26,00199 Roma RM	\N	\N	Ristorante di cibo locale	246	2025-06-17 13:15:36.016556
555	Le Onde Trattoria del Mare	366 254 3064	info@leonderestaurant.com	http://www.leonderestaurant.com/	Via Costantino Morin, 40,00195 Roma RM	https://www.instagram.com/leondetrattoriadelmare	https://www.facebook.com/p	Ristorante;Bar caffè	358	2025-06-17 13:15:36.016556
556	Ristorante "Apoteca - Provviste Alimentari" - Quartiere Flaminio, Roma	366 251 1733	prenotazioni@apotecaroma.it	http://www.apotecaroma.it/	Piazza Melozzo da Forlì, 15,00196 Roma RM	https://www.instagram.com/apoteca_roma	https://www.facebook.com/apotecaroma	Ristorante	605	2025-06-17 13:15:36.016556
557	El rincón Ecuatoriano	366 142 4868	\N	\N	Via Latina, 140/142,00179 Roma RM	\N	\N	Ristorante	19	2025-06-17 13:15:36.016556
558	Terrazza 121	366 119 4814	terrazza121@gmail.com	https://www.terrazza121.it/ristorante/	Via Salaria, 121/A,00198 Roma RM	https://www.instagram.com/terrazza121	https://www.facebook.com/terrazza121roma	Ristorante;Locale specializzato in cocktail	234	2025-06-17 13:15:36.016556
559	Italy Food Ristorante	366 105 9792	\N	\N	Piazza Giovanni Omiccioli, 20,00125 Roma RM	\N	\N	Ristorante italiano	531	2025-06-17 13:15:36.016556
560	Rosa - Cibo Italiano	360 723 273	alessandroroncaccia@icloud.com,info@mercatoditestaccio.it	http://www.mercatoditestaccio.it/banco/rosa-cibo-italiano/	Via Aldo Manuzio, 66c,00153 Roma RM	https://www.instagram.com/mercatoditestaccio	https://www.facebook.com/ROSA-428627264626207,https://www.facebook.com/TestaccioFoodMarket	Ristorante	241	2025-06-17 13:15:36.016556
561	RomAntica	357 398 7119	ristorante.romantica@gmail.com,info@romanticaristorante.it	https://romanticaristorante.it/	Via Emanuele Filiberto, 52,00185 Roma RM	https://www.instagram.com/romantica_ristoranteroma,https://www.instagram.com/ristoranteromanticaroma	https://www.facebook.com/ristoranteromanticaroma	Ristorante;Caffetteria	1812	2025-06-17 13:15:36.016556
562	Hotel Butterfly	353 409 4744	\N	https://it-it.facebook.com/hotelbutterfly/	Viale dei Gladiatori, 68,00135 Roma RM	\N	\N	Ristorante;Locale specializzato in cocktail;Musica dal vivo;Locale notturno;Ristorante per aperitivi	778	2025-06-17 13:15:36.016556
563	L'Osteria degli Avvocati	351 988 5897	losteriadegliavvocati@gmail.com	https://losteriadegliavvocati.it/	Via Trionfale, 92/94,00135 Roma RM	\N	\N	Ristorante;Diner	294	2025-06-17 13:15:36.016556
564	Vaca Loca	351 971 1382	\N	https://www.ristorantevacaloca.it/	V. di Settebagni, 724,00138 Roma RM	\N	\N	Ristorante;Diner;Lunch restaurant;Steakhouse	1576	2025-06-17 13:15:36.016556
565	Frugale Roma Food Garden	351 968 6496	frugaleroma@gmail.com	http://www.frugaleroma.com/	Via Adolfo Marco Boroli, 23,00156 Roma RM	\N	\N	Ristorante;Vivaio	1079	2025-06-17 13:15:36.016556
566	La Nuova Piazzetta	351 940 4029	\N	https://lanuovapiazzetta.shop/	Vicolo del Buon Consiglio, 23/a,00184 Roma RM	\N	\N	Ristorante italiano	36967	2025-06-17 13:15:36.016556
567	Clandestina Osteria	351 926 9513	\N	\N	Via dei Durantini, 288,00157 Roma RM	\N	\N	Ristorante italiano	155	2025-06-17 13:15:36.016556
568	Opera sushi	351 912 3943	operasushisrl@gmail.com	http://opera-sushi-roma.myshopify.com/	Via Metauro, 6B,00198 Roma RM	\N	\N	Ristorante giapponese	115	2025-06-17 13:15:36.016556
569	Opera Prima Ristorante	351 876 0451	\N	https://operaprimaristorante.com/	Via della Farnesina, 155,00135 Roma RM	https://www.instagram.com/operaprima_ristorante	https://www.facebook.com/profile.php?id=61558012121281	Ristorante	141	2025-06-17 13:15:36.016556
570	Giardini dell'Eden	351 869 8004	info@giardinidelleden.it,amministrazione@giardinidelleden.it	http://www.giardinidelleden.it/	Piazzale dello Stadio Olimpico, 8,00162 Roma RM	https://www.instagram.com/giardini.delleden	https://www.facebook.com/edenromaofficial	Ristorante;Locale specializzato in cocktail;Spazio per eventi;Locale notturno;Location per matrimoni	1161	2025-06-17 13:15:36.016556
571	Histeria Romana	351 849 1097	histeriaromana@gmail.com	https://www.histeriaromana.it/	Via di Casal del Marmo, 282,00135 Roma RM	https://www.instagram.com/histeriaromanaristorante	https://www.facebook.com/ristorantehisteriaromana	Ristorante	191	2025-06-17 13:15:36.016556
572	Ristorante Pizzeria La Masseria	351 833 8279	\N	\N	Via di Castel di Leva, 76,00134 Roma RM	\N	\N	Ristorante romano	1261	2025-06-17 13:15:36.016556
573	Verso Italian Coffee Home	351 822 4029	\N	\N	Viale della Piramide Cestia, 35,00153 Roma RM	\N	\N	Caffetteria;Locale specializzato in cocktail;Bar caffè;Pasticceria;Ristorante per aperitivi	313	2025-06-17 13:15:36.016556
574	Ristorante L’Incontro	351 820 0341	\N	https://m.facebook.com/ristorantelincontro	Via Tiberio Imperatore, 109,00145 Roma RM	\N	\N	Ristorante	30	2025-06-17 13:15:36.016556
575	Col Cavolo - Vegan Bistrot	351 767 5734	\N	https://www.facebook.com/colcavoloveganbistrot	Via Cesare Bosi, 7,00198 Roma RM	\N	\N	Ristorante vegano	278	2025-06-17 13:15:36.016556
576	Schietto cucina alla mano	351 760 0079	schietto.cucinaallamano@gmail.com	http://schiettocucinaallamano.it/	Via Vercelli, 6,00182 Roma RM	https://www.instagram.com/schietto_cucinallamano	https://www.facebook.com/schiettocucinallamano	Ristorante	589	2025-06-17 13:15:36.016556
577	Locanda Nocera	351 759 0202	\N	https://locandanocera.eatbu.com/	Via Viggiano, 155/b,00178 Roma RM	\N	\N	Ristorante	159	2025-06-17 13:15:36.016556
578	Rossopomodoro - La Bottega Stazione Roma Termini	351 758 7018	info@rossopomodoro.it,veneremilano@legalmail.it,dedadigital@legalmail.it	https://www.rossopomodoro.it/default.aspx	Piazza dei Cinquecento, 1/Piano -1 interno,00185 Stazione RM	https://www.instagram.com/rossopomodoro_italia	https://www.facebook.com/rossopomodoroofficial	Pizzeria;Ristorante napoletano	222	2025-06-17 13:15:36.016556
579	Mezze Maniche - Restaurant & Pool Bar	351 758 1492	\N	https://www.mezze-maniche.it/	Viale dell'Oceano Pacifico, 66,00144 Roma RM	\N	\N	Ristorante	3	2025-06-17 13:15:36.016556
580	Impact Food	351 743 3547	info@impactfood.it,f.testa@impactcorp.it,info@impactcorp.it,privacy@impactcorp.it,impactcorp@pec.it,protocollo@pec.gpdp.it,privacy@impactfood.it	https://www.impactfood.it/	Viale Maresciallo Pilsudski, 86,00197 Roma RM	https://www.instagram.com/impactfood_it,https://www.instagram.com/impact_ita	https://www.facebook.com/impactfoodit	Ristorante	2243	2025-06-17 13:15:36.016556
581	Fishfood2	351 733 9450	\N	https://www.facebook.com/profile.php?id=61551002883954	Via Annia Regilla, 27,00178 Roma RM	\N	\N	Ristorante	104	2025-06-17 13:15:36.016556
582	Tegamino - Vineria e Gastonomia	351 732 6736	info@tegaminopiazzanavona.it	http://www.tegaminopiazzanavona.it/	Piazza Navona, 52,00186 Roma RM	https://www.instagram.com/tegamino_piazza_navona	https://www.facebook.com/tegaminoapiazzanavona	Ristorante	299	2025-06-17 13:15:36.016556
583	DEMA Restaurant	351 693 2555	\N	http://demarestaurant.eatbu.com/	Via Festo Avieno, 52,00136 Roma RM	\N	\N	Ristorante	299	2025-06-17 13:15:36.016556
584	Magnolia Lounge	351 681 3867	\N	\N	Viale delle Olimpiadi,00135 Roma RM	\N	\N	Ristorante;Locale notturno	32	2025-06-17 13:15:36.016556
585	Per Passione	351 671 7734	\N	https://www.facebook.com/Perpassione14/	Via Catania 70, Mercato Italia Box 47,00161 Roma RM	\N	\N	Ristorante	18	2025-06-17 13:15:36.016556
586	Pomodoro E Basilico	351 670 9589	\N	\N	Via Elvio Pertinace, 1,00145 Garbatella RM	\N	\N	Ristorante	1	2025-06-17 13:15:36.016556
587	Óikos Trattoria Moderna	351 647 7266	\N	https://www.instagram.com/Oikosroma	Via Flaminia Nuova, 230/232,00191 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/Oikosroma,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante italiano	151	2025-06-17 13:15:36.016556
588	Gregory's Jazz club	351 645 7888	info@gregorysjazz.com	http://www.gregorysjazz.com/	Via Gregoriana, 54/a,00187 Roma RM	https://www.instagram.com/gregorysjazzclub	https://www.facebook.com/gregorysjazzclub	Ristorante;Musica dal vivo;Jazz club;Ristorante di sushi;Enoteca	1231	2025-06-17 13:15:36.016556
589	Amorì Cucina & Vineria	351 589 3207	\N	https://amori.superbexperience.com/	Via Calcinaia, 37,00139 Roma RM	\N	\N	Ristorante	169	2025-06-17 13:15:36.016556
590	Cantera Parioli	351 556 1514	canterasrl@gmail.com,canteramilano@gmail.com	http://www.canteragroup.it/	Via Ruggero Fauro, 2,00197 Roma RM	\N	\N	Ristorante	188	2025-06-17 13:15:36.016556
591	Vigna Stelluti Pasticceria Bar	351 551 6557	info@vignastelluti.it	http://www.vignastelluti.it/	Largo di Vigna Stelluti, 4,00191 Roma RM	https://www.instagram.com/vignastellutiroma	https://www.facebook.com/vignastellutiofficial	Ristorante;Bar;Gelateria;Pasticceria;Caffetteria	988	2025-06-17 13:15:36.016556
592	Etico Food | Inclusive Restaurant	351 540 3495	info@eticofood.it	https://www.eticofood.it/	Via Giuseppe Pisanelli, 39,00196 Roma RM	\N	\N	Ristorante;Ristorante per aperitivi	114	2025-06-17 13:15:36.016556
593	Sette Portate	351 529 3430	\N	https://www.facebook.com/profile.php?id=100076104676884	Via Rosa Guarnieri Carducci,00145 Roma RM	\N	\N	Ristorante;Zona ristorazione	69	2025-06-17 13:15:36.016556
594	Taberna all'Acquedotto - Ristorante	351 506 2782	\N	\N	Via Frascati, 50,00178 Roma RM	\N	\N	Ristorante	269	2025-06-17 13:15:36.016556
595	Sgarbato	351 501 6718	\N	https://www.sgarbatoroma.com/	Via delle Sette Chiese, 107e,00145 Roma RM	https://www.instagram.com/sgarbatoroma	https://www.facebook.com/sgarbatoroma	Pub;Ristorante per aperitivi	139	2025-06-17 13:15:36.016556
596	Puccia Express	351 499 9663	pucciexpressparioli@gmail.com	https://pugliaexpress.it/	Via Gualtiero Castellini, 20,00197 Roma RM	https://www.instagram.com/pucciaexpress	https://www.facebook.com/	Ristorante	99	2025-06-17 13:15:36.016556
597	Ristorante Il Baiardo	351 382 4656	\N	https://ristoranteilbaiardo.it/intro/	Via del Baiardo, 28,00191 Roma RM	https://www.instagram.com/ristoranteilbaiardo	https://www.facebook.com/people	Ristorante	123	2025-06-17 13:15:36.016556
598	aIQu Roma	351 377 3141	\N	https://iq-roma.eatbu.com/?lang=it	V. di Settebagni, 718,00138 Roma RM	\N	\N	Ristorante fusion asiatico	75	2025-06-17 13:15:36.016556
599	Primo Urban Bistrot - Pinseria Cruderia	351 348 7585	info@primobistrot.com	https://www.leggimenu.it/menu/primourbanbistrot	Via Pietro Manzi, 1,00153 Roma RM	https://www.instagram.com/primourbanbistrot	\N	Ristorante	637	2025-06-17 13:15:36.016556
600	Giunca Pub Bistrot	351 347 7001	\N	https://instagram.com/giuncabistrot?igshid=YmMyMTA2M2Y=	Via Antonio Maria Lorgna, 8,00143 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/giuncabistrot,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Bistrò;Pub;Ristorante	214	2025-06-17 13:15:36.016556
601	Tata Tandoori	351 341 7174	\N	http://www.ricetteindiane.it/	Via Monte Giberto, 157-159,00138 Roma RM	\N	https://www.facebook.com/Cucina-indiana-a-casa-vostra-291259504232482	Ristorante da asporto;Servizio di catering	14	2025-06-17 13:15:36.016556
602	Brunswick Cafè	351 335 2309	\N	http://brunswickcafe.superbexperience.com/	Lungotevere dell'Acqua Acetosa, 10,00197 Roma RM	\N	\N	Ristorante americano	226	2025-06-17 13:15:36.016556
603	Pasta Box 2.0	351 322 3239	\N	https://www.pastabox2p0.com/	Via Gabi, 36/38,00183 Roma RM	https://www.instagram.com/pasta.box2.0	https://www.facebook.com/pastaboxduepuntozero	Ristorante italiano;Fast food	305	2025-06-17 13:15:36.016556
604	Koû Koû	351 310 0815	koukourome@gmail.com	http://www.koukou.it/	Via Monte Pertica, 41,00195 Roma RM	https://www.instagram.com/kou.kouroma	https://www.facebook.com/profile.php?id=61560266815819	Ristorante giapponese;Pasticceria francese	92	2025-06-17 13:15:36.016556
605	Profumo Spazio Sensoriale	351 276 7173	info@profumospaziosensoriale.com	http://www.profumoroma.com/	Via di Villa Lauchli, 1,00191 Roma RM	https://www.instagram.com/profumoroma	https://www.facebook.com/ProfumoRoma	Ristorante italiano;Locale specializzato in cocktail;Organizzatore di eventi;Locale notturno	2401	2025-06-17 13:15:36.016556
606	JOE - Cucina di Strada - Original BBQ	351 026 2468	cookie@joeoriginalbbq.it	https://www.joeoriginalbbq.it/	Via Gomenizza, 61,00195 Roma RM	https://www.instagram.com/joeoriginalbbq	https://www.facebook.com/yootheme,https://www.facebook.com/joeoriginalbbq.roma	Ristorante americano	30	2025-06-17 13:15:36.016556
607	5 Spezie Ristorante	351 010 9441	\N	\N	Via della Villa di Lucina, 4-6,00145 Roma RM	\N	\N	Ristorante indiano	30	2025-06-17 13:15:36.016556
608	Game of Burger	350 503 3873	\N	https://gameofburger.order.app.hd.digital/menus	Via Camerata Picena, 321,00138 Roma RM	\N	\N	Hamburger;Ristorante americano	49	2025-06-17 13:15:36.016556
609	Pastaus	350 188 9043	\N	\N	Via Leopoldo Traversi, 10/12,00154 Roma RM	\N	\N	Ristorante italiano	12	2025-06-17 13:15:36.016556
610	Clara Roma	350 045 7317	info@clararomarestaurant.com	http://www.clararomarestaurant.com/	Largo del Teatro Valle, 4,00186 Roma RM	https://www.instagram.com/clararoma_restaurant	https://www.facebook.com/profile.php?id=61567185248364	Ristorante	28	2025-06-17 13:15:36.016556
611	Rinomato San Giovanni	349 895 7320	\N	https://www.facebook.com/rinomatosangiovanni/	Via Soana, 30 /32,00183 Roma RM	\N	\N	Hamburger;Ristorante	514	2025-06-17 13:15:36.016556
612	Oro Bistrot	349 889 2632	info@orobistrotroma.it	https://www.orobistrot.it/	Via di S. Eufemia, 19,00187 Roma RM	https://www.instagram.com/oro_bistrot_roma	https://www.facebook.com/orobistrotroma	Ristorante;Locale specializzato in cocktail	1556	2025-06-17 13:15:36.016556
613	Porto Cervo	349 686 2597	\N	\N	Via Sirte, 32/34,00199 Roma RM	\N	\N	Ristorante;Pizzeria	8	2025-06-17 13:15:36.016556
614	Le Mani in Pasta	349 613 5219	lemaniinpasta.testaccio@gmail.com	https://www.lemaniinpastaroma.it/	Via Beniamino Franklin,00153 Roma RM	https://www.instagram.com/lemaniinpastaroma	https://www.facebook.com/LemaninPastaTestaccio	Ristorante	90	2025-06-17 13:15:36.016556
615	L' Angolo di Sicilia	349 608 0533	angolodisicilia@gmail.com	https://www.unangolodisicilia.it/	Via Dardanelli, 19,00195 Roma RM	https://www.instagram.com/felicesalvadore5	https://www.facebook.com/unangolodisicilia	Ristorante	1494	2025-06-17 13:15:36.016556
616	La Quercia Vineria	349 532 6335	vinerialaquercia@gmail.com	https://www.vinerialaquercia.it/	Via di Vigna Fabbri, 25,00179 Roma RM	https://www.instagram.com/vineria_laquercia	https://www.facebook.com/laquerciavineria	Ristorante;Bar;Diner;Negozio di liquori;Pub;Enoteca;Negozio di vini	97	2025-06-17 13:15:36.016556
617	Vintavè	349 478 8282	info@vintave.it	http://www.vintave.it/	Via Mario Rigamonti, 100,00142 Roma RM	\N	\N	Ristorante	185	2025-06-17 13:15:36.016556
618	Trattoria del Pesce	349 335 2560	\N	http://www.trattoriadelpesce.it/	Via Folco Portinari, 27,00151 Roma RM	\N	\N	Ristorante di pesce	1105	2025-06-17 13:15:36.016556
619	Also Wine - Cucina di Mercato	349 211 7219	commerciale@alsowine.it	http://www.alsowine.it/	Via Chiana 115,MercatoTrieste Box, 117,00198 Roma RM	https://www.instagram.com/alsowine	https://www.facebook.com/alsowine	Ristorante italiano;Gastronomia;Fast food;Enoteca	122	2025-06-17 13:15:36.016556
620	Blackmarket Hall - Rione Monti	349 199 5295	blackmarketmonti@gmail.com	http://www.blackmarkethall.com/	Via de' Ciancaleoni, 31,00184 Roma RM	https://www.instagram.com/blackmarkethall	https://www.facebook.com/blackmarkethall	Ristorante;Locale specializzato in cocktail;Musica dal vivo;Enoteca	3236	2025-06-17 13:15:36.016556
621	Cotton Club Roma	349 070 9468	info@cottonclubroma.it	http://www.cottonclubroma.it/	Via Bellinzona, 2,00198 Roma RM	\N	https://www.facebook.com/sharer,https://www.facebook.com/CottonClubRoma,https://www.facebook.com/lallo-circosta-46343335195,https://www.facebook.com/fabiodisilvestre,https://www.facebook.com/andrea.rongioletti.3,https://www.facebook.com/alex.massari.71	Ristorante;Jazz club;Locale notturno;Musica dal vivo	560	2025-06-17 13:15:36.016556
622	Zia Rosetta	348 895 9494	ordini@ziarosetta.com,info@ziarosetta.com	http://www.ziarosetta.com/	Via Urbana, 54,00184 Roma RM	https://www.instagram.com/ziarosetta,https://www.instagram.com/v1	https://www.facebook.com/ziarosettaroma	Ristorante;Ristorante di dessert;Gastronomia;Paninoteca	798	2025-06-17 13:15:36.016556
623	Rione 24 Roma Eur	348 891 9252	\N	https://www.rione24.it/	Viale dell'Arte, 42,00144 Roma RM	https://www.instagram.com/rione24_eur	https://www.facebook.com/Rione24	Ristorante	239	2025-06-17 13:15:36.016556
624	Borgo Rustella	348 759 4958	\N	http://www.borgorustella.it/	Via del Casale Rocchi, 6,00158 Roma RM	\N	\N	Ristorante	286	2025-06-17 13:15:36.016556
625	Dom Vescovio	348 563 6147	\N	\N	Via Moricone, 5,00199 Roma RM	\N	\N	Bar;Locale specializzato in cocktail;Ristorante per aperitivi	120	2025-06-17 13:15:36.016556
626	L'Antica Pizzeria da Michele	348 545 7449	info@damichele.net	http://www.damichele.net/	Via Flaminia, 82,00196 Roma RM	https://www.instagram.com/pizzeriadamichele	https://www.facebook.com/damichele1870	Pizzeria;Ristorante	5011	2025-06-17 13:15:36.016556
627	Time Out Roma	348 262 6816	\N	https://www.timeoutroma.com/time-out-club/	Via Cristoforo Colombo, 112,00154 Roma RM	https://www.instagram.com/timeoutroma	https://www.facebook.com/timeoutclubroma	Ristorante	91	2025-06-17 13:15:36.016556
628	Viecce Bistrò	348 245 9745	\N	\N	Via Luigi Mancinelli, 30-32,00199 Roma RM	\N	\N	Ristorante;Bar	82	2025-06-17 13:15:36.016556
629	Prosecco e Polpette Ristorante	348 131 1714	\N	http://www.proseccoepolpette.it/	Via Appia Pignatelli, 450,00178 Roma RM	\N	https://www.facebook.com/bistropandp	Ristorante	458	2025-06-17 13:15:36.016556
630	Tierra Organic Bistrot	347 991 5420	\N	\N	Via Tirso, 34,00198 Roma RM	\N	\N	Ristorante	110	2025-06-17 13:15:36.016556
631	Crash Roma	347 944 9129	info@mysite.com,info@crashroma.it	http://www.crashroma.it/	Via S. Marino, 47B,00198 Roma RM	https://www.instagram.com/crash_roma	https://www.facebook.com/crashlocale	Ristorante;Enoteca	259	2025-06-17 13:15:36.016556
632	Cappuccino Doc	347 920 7379	\N	\N	Via Ostiense, 71F,00154 Roma RM	\N	\N	Caffè;Bar;Ristorante specializzato in colazioni	334	2025-06-17 13:15:36.016556
633	Rolinho Sushi Fusion Libia	347 853 2631	rolinho.ciampino@gmail.com	http://www.rolinho.com/	Via Tripoli, 135,00199 Roma RM	https://www.instagram.com/rolinho.sushifusion	https://www.facebook.com/rolinhosushifusion	Ristorante di sushi	106	2025-06-17 13:15:36.016556
634	Caciocavallo Impiccato	347 757 5580	info@caciocavalloimpiccato.net	https://caciocavalloimpiccato.net/en/about-us/	Piazzale 12 Ottobre 1492,00154 Roma RM	https://www.instagram.com/caciocavalloimpiccato	https://www.facebook.com/cimpiccato	Ristorante	83	2025-06-17 13:15:36.016556
635	Luce Experience	347 718 8592	\N	https://www.facebook.com/LuceExperienceRoma/	Via Ardeatina, 164,00134 Roma RM	\N	\N	Ristorante;Fornitore di alimenti e bevande per la ristorazione;Ristorante con discoteca;DJ;Musica dal vivo;Pizza da asporto;Pub;Ristorante di sushi;Sushi takeaway	569	2025-06-17 13:15:36.016556
636	La Tana	347 698 2056	\N	\N	Via dei Galla e Sidama, 65,00199 Roma RM	\N	\N	Ristorante italiano	213	2025-06-17 13:15:36.016556
637	Dar Pastaro	347 667 1998	\N	\N	Via Andrea Meldola, 122,00143 Roma RM	\N	\N	Ristorante;Negozio di pasta fresca	21	2025-06-17 13:15:36.016556
638	Bistrot Ventitre Roma	347 666 4117	\N	https://instagram.com/bistrotventitre?utm_source=ig_profile_share&igshid=hsmgo27bka0t	Via Guido de Ruggiero, 22/24,00142 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/bistrotventitre,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante	88	2025-06-17 13:15:36.016556
639	Osteria Fraschetteria "dallo CHEF"	347 578 0093	\N	https://www.facebook.com/licoccetti/	Viale Palmiro Togliatti, 1627,00155 Roma RM	\N	\N	Ristorante romano	652	2025-06-17 13:15:36.016556
640	Giardino di Giulia e Fratelli	347 509 2772	\N	https://www.facebook.com/Il-Giardino-di-Giulia-e-Fratelli-544986845537497/	Via Appia Antica, 176,00179 Roma RM	\N	\N	Ristorante italiano;Ristorante per famiglie	755	2025-06-17 13:15:36.016556
641	Ivy Food Music & Drink	347 492 8727	fabio.sposato@libero.it	https://www.ivyfoodmusicedrink.it/	Corso Trieste, 133,00198 Roma RM	https://www.instagram.com/ivyfoodmusicdrink	https://www.facebook.com/ivyfoodmusicdrink	Ristorante;Locale specializzato in cocktail;Enoteca	257	2025-06-17 13:15:36.016556
642	Lacki Roma	347 233 9078	\N	https://it-it.facebook.com/vialocchi/	Via Vittorio Locchi, 23,00197 Roma RM	\N	\N	Bistrò;Ristorante	32	2025-06-17 13:15:36.016556
643	El Matadero	346 327 4522	elmatadero1989@gmail.com	http://elmatadero.it/	Via Pontina, 395,00128 Roma RM	https://www.instagram.com/elmataderoma	https://www.facebook.com/elmataderoma	Ristorante	180	2025-06-17 13:15:36.016556
644	Marcolino pane e vino	346 086 2444	\N	http://www.marcolinopanevino.com/	Via Pietro Fedele, 55,00179 Roma RM	\N	\N	Ristorante	302	2025-06-17 13:15:36.016556
645	La Fraschetta Der Panino	345 847 4887	giovannicappiello87@gmail.com	https://www.lafraschettaderpanino.com/en-gb	Via Cavour, 284/286,00184 Roma RM	https://www.instagram.com/myinstagram,https://www.instagram.com/lafraschettaderpanino	https://www.facebook.com/https,https://www.facebook.com/p	Ristorante per famiglie;Paninoteca	2774	2025-06-17 13:15:36.016556
646	Gezin pub roma	345 355 6387	\N	https://www.gezinpub.com/	Via Amatrice, 32,00199 Roma RM	https://www.instagram.com/gezin_pub_roma	https://www.facebook.com/gezinpub	Ristorante;Birreria all'aperto;Birreria;Negozio di birra;Locale specializzato in cocktail;Giardino;Ristopub;Hamburger;Pub;Ristorante per aperitivi	310	2025-06-17 13:15:36.016556
647	Pizzeria & Cucina Romana Gear Lab	345 339 0218	\N	\N	Via Durazzo, 21,00195 Roma RM	\N	\N	Ristorante;Hamburger;Pizzeria a domicilio;Pizzeria	66	2025-06-17 13:15:36.016556
648	Munny Bistrot Marché	345 330 6374	\N	\N	Piazza Nostra Signora di Guadalupe, 7a/7b,00135 Roma RM	\N	\N	Ristorante	55	2025-06-17 13:15:36.016556
649	Tipico 20	345 240 0053	\N	\N	Via Giovanni Giolitti, 212/A,00185 Roma RM	\N	\N	Ristorante;Bar;Gastronomia;Enoteca	53	2025-06-17 13:15:36.016556
650	Novus-Salotto romano ristorante	344 447 2015	ristorantenovus@gmail.com	https://www.ristorantenovus.it/	Via Zara, 27,00198 Roma RM	https://www.instagram.com/ristorante.novus	https://www.facebook.com/p	Ristorante	67	2025-06-17 13:15:36.016556
651	Sarkós Roma	344 348 7113	info@sarkosrestaurant.com	https://sarkosrestaurant.com/	Piazza Iside, 6,00184 Roma RM	https://www.instagram.com/sarkos_restaurant,https://www.instagram.com/sarkosroma	https://www.facebook.com/sarkosrestaurant	Ristorante	136	2025-06-17 13:15:36.016556
652	Istanbul Pizza Kebab Pasha	344 275 7042	\N	\N	Viale Eritrea, 92,00199 Roma RM	\N	\N	Ristorante turco;Negozio di kebab	29	2025-06-17 13:15:36.016556
653	Country House Bistrò	344 266 5078	\N	https://m.facebook.com/CountryHouseBistro/	Via Ferruccio Zambonini, 25/27,00158 Roma RM	\N	\N	Ristorante	56	2025-06-17 13:15:36.016556
654	Il Mulino ai quattro venti	342 802 2846	\N	https://ilmulinoaiquattroventi.metro.rest/?lang=it	Via Andrea Busiri Vici, 48,00152 Roma RM	\N	\N	Ristorante	323	2025-06-17 13:15:36.016556
655	"DOC" EnoBistrot - Cruderia & Cucina	342 746 4435	doccruderiabistrot@gmail.com	https://docenobistrot.it/	Via Giuseppe Giulietti, 5,00154 Roma RM	https://www.instagram.com/doccruderia.official	https://www.facebook.com/people	Ristorante;Bar;Bistrò;Enoteca	1015	2025-06-17 13:15:36.016556
656	Snoopy Food	342 736 2034	hazeburner909@gmail.com	https://snoopyfood.myshopify.com/	Via Fulvio Bernardini, 81,00142 Roma RM	\N	\N	Ristorante vegano	1	2025-06-17 13:15:36.016556
657	Gauchos Ristoranti - Battistini	342 601 7529	info@gauchosristoranti.com	http://www.gauchosristoranti.com/	Via Mattia Battistini, 606,00167 Roma RM	https://www.instagram.com/gauchos_ristoranti_battistini	https://www.facebook.com/gauchosristoranti,https://www.facebook.com/help/cookies	Ristorante argentino;Bar e grill;Barbecue;Ristorante specializzato in piatti di carne;Pizzeria	2443	2025-06-17 13:15:36.016556
658	Osteria Oliva	342 582 8879	osteriaoliva@bzarhotel.it,itsupport@bzarhotel.it	https://www.bzarhotelandco.com/osteria-oliva	Via dei Serpenti, 110,00184 Roma RM	https://www.instagram.com/osteriaoliva_monti	https://www.facebook.com/osteriaoliva.monti	Ristorante	1290	2025-06-17 13:15:36.016556
659	Trattoria da Masaniello	342 574 4236	\N	https://www.facebook.com/TrattoriadaMasaniello/	Via di Torrevecchia, 190,00168 Roma RM	\N	\N	Ristorante	143	2025-06-17 13:15:36.016556
660	Vesper Café Enoteca	342 553 5344	\N	\N	Piazza Massa Carrara, 5,00162 Roma RM	\N	\N	Pub;Bar;Ristorante per aperitivi	1067	2025-06-17 13:15:36.016556
661	EGO Ristorante - Roma	342 547 0485	info@egorestaurant.it	https://www.egorestaurant.it/	Via Etruria, 35,00183 Roma RM	https://www.instagram.com/ego_ristorante	https://www.facebook.com/ego.ristorante	Ristorante	57	2025-06-17 13:15:36.016556
662	Da Pino L'Arrosticino	342 386 0838	\N	https://www.instagram.com/da.pino.larrosticino?igsh=dnhjOTRnbmdjdGpw&utm_source=qr	Viale Camillo Sabatini, 171,00144 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/da.pino.larrosticino,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante	406	2025-06-17 13:15:36.016556
663	Jambo Bistrot	342 312 5088	\N	\N	Via Laurentina, 10B,00142 Roma RM	\N	\N	Ristorante per aperitivi;Sala eventi	73	2025-06-17 13:15:36.016556
664	Sakoo Sushi	342 108 3386	sukisushiroma@gmail.com,sakoosushiroma@gmail.com	https://www.sakoosushiroma.it/	Via Bellagio, 2,00188 Roma RM	https://www.instagram.com/sukisushiroma,https://www.instagram.com/sakoosushiroma	https://www.facebook.com/SUKI.RESTAURANT,https://www.facebook.com/SAKOOSUSHI.RESTAURANT	Ristorante giapponese	263	2025-06-17 13:15:36.016556
665	Tramjazz	342 072 0089	info@tramjazz.com	http://www.tramjazz.com/	Piazza di Porta Maggiore,00176 Roma RM	\N	\N	Ristorante;Musica dal vivo	136	2025-06-17 13:15:36.016556
829	I GELSI - Maneggio Restaurant	392 389 3370	\N	https://igelsi.eatbu.com/?lang=it	Via Enzo Musumeci Greco, 10,00139 Roma RM	\N	\N	Ristorante;Pizzeria	256	2025-06-17 13:15:36.016556
666	Retrò Restaurant	340 993 3959	info@retrorestaurant.it	https://www.retrorestaurant.it/	Via Trionfale, 13921,00135 Roma RM	https://www.instagram.com/retro.ristorante	https://www.facebook.com/profile.php?id=61553912704858	Ristorante	134	2025-06-17 13:15:36.016556
667	Istanbul Kebab	340 941 1142	\N	https://www.facebook.com/Istanbul-Kebab-225782272177/?fref=ts	Viale Giustiniano Imperatore, 29,00145 Roma RM	\N	\N	Negozio di kebab;Fast food;Ristorante turco	660	2025-06-17 13:15:36.016556
668	Casale Appio Locanda	340 908 9208	locanda@casaleappio.it	http://casaleappio.it/	Via Vallericcia, snc,00178 Roma RM	https://www.instagram.com/casaleappiolocanda	https://it-it.facebook.com/casaleappio	Ristorante	340	2025-06-17 13:15:36.016556
669	L'Orto di Alberico (Tenuta Principe Alberico) - Degustazione Vini, Ristorante Biologico e Picnic Roma	340 808 8211	info@ortodialberico.it	http://ortodialberico.it/?utm_source=googlemaps&utm_campaign=Local&utm_medium=organic&utm_content=link_home_gmaps	Via di Fioranello, 34,00134 Roma RM	\N	\N	Vigneto;Ristorante	91	2025-06-17 13:15:36.016556
670	Marco G Osteria	340 797 0937	info@marcog.it	http://www.marcog.it/	Via Statilia, 12,00185 Roma RM	https://www.instagram.com/marco_g_ristorante	https://www.facebook.com/Marco-G-Ristorante-129895167025371	Ristorante;Pizzeria	1421	2025-06-17 13:15:36.016556
671	LOI ristorante Quinto Moro ristorante Sardo	340 763 2186	\N	\N	Via Siria, 1g,00179 Roma RM	\N	\N	Ristorante	152	2025-06-17 13:15:36.016556
672	Caffè & Libri- Cocktail & Library	340 646 5032	\N	https://essenzaverde.it/	Piazza dell'Orologio, 14,00186 Roma RM	\N	\N	Caffè;Bar;Ristorante specializzato in brunch;Locale specializzato in cocktail;Spazio di coworking;Biblioteca;Negozio di libri usati	264	2025-06-17 13:15:36.016556
673	Le Mani in Pasta	340 489 3361	\N	https://www.facebook.com/LemaninPastaTestaccio/	Viale Erminio Spalla, 170,00142 Roma RM	\N	\N	Ristorante	77	2025-06-17 13:15:36.016556
674	Ristorante Palmieri	340 264 8946	mario.rossi@gmail.com,info@ristorantepalmieri.it,palmieriinfo@ristorantepalmieri.it	http://ristorantepalmieri.it/	Via di Grotta Perfetta, 555/A,00142 Roma RM	https://www.instagram.com/ristorantepalmieri	https://www.facebook.com/RistorantePalmieri,https://www.facebook.com/privacy/explanation	Ristorante	733	2025-06-17 13:15:36.016556
675	Paporosa Fish e Co.	340 219 4597	\N	https://www.paporosafishandco.it/	Via Fezzan, 11,00199 Roma RM	\N	\N	Ristorante di pesce;Bistrò;Gastronomia;Pokè bar;Sushi takeaway	73	2025-06-17 13:15:36.016556
676	Risto Bar Fonte	340 180 1392	\N	\N	Via Andrea Meldola, 157,00143 Roma RM	\N	\N	Ristorante;Bar;Fornitore di alimenti e bevande per la ristorazione	30	2025-06-17 13:15:36.016556
677	Osteria Funari dal 1960 | Ristorante Pizzeria	340 144 6806	\N	https://www.facebook.com/pizzeriafunari	Via Trionfale, 11535,00135 Roma RM	\N	\N	Ristorante;Bar;Pizzeria a domicilio;Pizzeria	289	2025-06-17 13:15:36.016556
678	Ristorante Figo Parioli	340 143 7300	\N	https://www.figoristoranti.it/ristorante-figo-parioli/	Viale Parioli, 178,00197 Roma RM	https://www.instagram.com/figoristoranti.it,https://www.instagram.com/ristorantefigoparioli	https://www.facebook.com/figoristoranti,https://www.facebook.com/ristorantefigoparioli	Ristorante	102	2025-06-17 13:15:36.016556
679	Scima - Roma	339 874 3355	\N	\N	Via Annia Regilla, 110,00178 Roma RM	\N	\N	Ristorante	33	2025-06-17 13:15:36.016556
680	La Gallina Capricciosa	339 794 2468	\N	\N	Via Giuseppe Sacconi, 53,00196 Roma RM	\N	\N	Ristorante peruviano	404	2025-06-17 13:15:36.016556
681	Lievito Chiana	339 716 0485	\N	https://www.lievitopizzeria.it/	Via Chiana, 58,00198 Roma RM	https://www.instagram.com/lievito_official	\N	Pizzeria;Ristorante italiano	657	2025-06-17 13:15:36.016556
682	NOSH Roma	339 688 7787	\N	https://www.instagram.com/noshroma/	Via Prisciano, 24,00136 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/noshroma,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante per aperitivi	6	2025-06-17 13:15:36.016556
683	Tosca Eccellenze Toscane	339 681 5381	privacy@tosca-eccellenzetoscane.com	https://tosca-eccellenzetoscane.com/	Via Laurentina, 865,00143 Roma RM	https://www.instagram.com/tosca.italia	https://www.facebook.com/toscaeccellenzetoscane	Ristorante toscano	7	2025-06-17 13:15:36.016556
684	La Fraschetta Tuscolana	339 677 8756	\N	https://www.facebook.com/www.lafraschettatuscolana.it	Via Caio Manilio, 6,00174 Roma RM	\N	\N	Ristorante;Ristorante italiano	1072	2025-06-17 13:15:36.016556
685	Il GRIFONE 3.0 EUR	339 588 9129	\N	\N	Via Cristoforo Colombo, 434 A,00145 Roma RM	\N	\N	Ristorante;Fornitore di alimenti e bevande per la ristorazione;Locale specializzato in cocktail;Lunch restaurant;Bar caffè	68	2025-06-17 13:15:36.016556
686	Trattoria Toscana Roma	339 506 9858	\N	https://www.instagram.com/trattoriatoscanaroma/	Via Gasperina, 166,00173 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/trattoriatoscanaroma,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante	528	2025-06-17 13:15:36.016556
687	Il Chicco e il Calice ristorante eur	339 430 2830	\N	https://www.instagram.com/ilchiccoeilcaliceofficial/	Viale Europa, 288,00144 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/ilchiccoeilcaliceofficial,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante	45	2025-06-17 13:15:36.016556
688	Mastro Papone Bistrot	339 282 0283	info@mercatoditestaccio.it	http://www.mercatoditestaccio.it/banco/mastro-papone-bistrot/	Via Lorenzo Ghiberti,00153 Roma RM	https://www.instagram.com/mastropaponebistrot,https://www.instagram.com/mercatoditestaccio	https://www.facebook.com/TestaccioFoodMarket	Ristorante	7	2025-06-17 13:15:36.016556
689	Polpetta Roger | Ghost Kitchen Roma	339 250 6213	\N	\N	Via dell'Acqua Marcia, 31,00158 Roma RM	\N	\N	Ristorante italiano;Ristorante vegano	7	2025-06-17 13:15:36.016556
690	La Crostaceria Termini	339 154 6533	\N	\N	Piazza dei Cinquecento,00185 Roma RM	\N	\N	Ristorante	7	2025-06-17 13:15:36.016556
691	Ch 18 87	338 944 9982	\N	\N	Via di Monte Testaccio, 30,00153 Roma RM	\N	\N	Locale specializzato in cocktail;Ristorante per aperitivi	16	2025-06-17 13:15:36.016556
692	Sir Daniel	338 915 7435	\N	\N	Via Adige, 86,00198 Roma RM	\N	\N	Ristorante;Locale specializzato in cocktail;Hamburger;Musica dal vivo;Music club;Pizzeria;Pub	362	2025-06-17 13:15:36.016556
693	Cucina In Piazza	338 768 8673	\N	\N	Piazza di S. Eurosia, 4,00154 Roma RM	\N	\N	Ristorante;Bar	30	2025-06-17 13:15:36.016556
694	Trattoria Darì	338 768 8673	\N	https://social.quandoo.com/it/groups/trattoria-dar%C3%AC-100347	Via Marco Tabarrini, 9a,00178 Roma RM	\N	\N	Ristorante	279	2025-06-17 13:15:36.016556
695	Discoteca Giardini dell'Eden	338 723 0339	\N	https://www.eventidiscotecheroma.it/?utm_source=google&utm_medium=wix_google_business_profile&utm_campaign=8029852780518161475	Piazzale dello Stadio Olimpico, 8,00162 Roma RM	https://www.instagram.com/eventi_disco_roma	https://www.facebook.com/EventiRomaNoi,https://www.facebook.com/sharer	Ristorante con discoteca	5	2025-06-17 13:15:36.016556
696	Osteria Mamma Mia	338 695 2979	info@osteriamammamia.it,prenotazioni@osteriamammamia.it	https://www.osteriamammamia.it/	Via Masolino da Panicale, 2/4,00196 Roma RM	https://www.instagram.com/osteria.mammamia	https://www.facebook.com/osteriamammamiamasolino	Ristorante italiano	807	2025-06-17 13:15:36.016556
697	PRIMA LA MATERIA	338 601 6684	\N	https://www.facebook.com/primalamateria/	Via Cesare Baronio, 24,00179 Roma RM	\N	\N	Pizza da asporto;Fornaio;Ristorante italiano;Pizzeria;Ristorante vegano;Ristorante vegetariano	150	2025-06-17 13:15:36.016556
698	Enoteca Bellini Roma	338 585 5279	info@enotecabellini.it	http://www.enotecabellini.it/	Via del Teatro Pace, 37,00186 Roma RM	https://www.instagram.com/enotecabellini,https://www.instagram.com/enotecabelliniroma	https://www.facebook.com/EnotecaBelliniRoma	Ristorante italiano	99	2025-06-17 13:15:36.016556
699	Mattarello Garbatella	338 431 6529	\N	http://www.mattarello.net/	Piazza Damiano Sauli, 8,00154 Roma RM	\N	\N	Ristorante;Pizzeria	1344	2025-06-17 13:15:36.016556
700	Da Trani Restaurant	338 419 3596	info@ristorantedatrani.it,info@ristorantedatrani.com	http://www.ristorantedatrani.com/	Via Genova, 20-22,00184 Roma RM	https://www.instagram.com/ristorantedatrani	https://www.facebook.com/ristorantedatrani	Ristorante di cucina mediterranea;Specialità carne alla griglia;Pizza da asporto;Ristorante di pesce	1431	2025-06-17 13:15:36.016556
701	Il Bistrot di Officine Farneto	338 355 6960	\N	https://www.officinefarneto.it/bistrot	Via dei Monti della Farnesina, 73A,00135 Roma RM	\N	\N	Ristorante;Centro conferenze	804	2025-06-17 13:15:36.016556
702	SushiSun Elite Porta Pia	338 312 8258	info@sushisun.it	https://sushisun.it/	Piazza Alessandria, 11,00198 Roma RM	https://www.instagram.com/sushisunroma	https://www.facebook.com/sushisunroma	Ristorante giapponese;Ristorante	540	2025-06-17 13:15:36.016556
703	Sano Lab	338 304 2698	info@sanolab.it	http://www.sanolab.it/	Via Palermo, 81,00184 Roma RM	https://www.instagram.com/sanolab.roma	https://www.facebook.com/sanolabroma	Pokè bar;Fast food;Ristorante da asporto	135	2025-06-17 13:15:36.016556
704	NC Dining Ristorante presso NC Sporting Club	338 300 8421	\N	\N	Via di Quarto Peperino, 10,00188 Roma RM	\N	\N	Ristorante	13	2025-06-17 13:15:36.016556
705	Masa Rooftop	338 229 3943	20info@masarooftop.it,info@masarooftop.it	https://masarooftop.it/	Via di S. Maria Maggiore, 143,00185 Roma RM	https://www.instagram.com/masarooftop	\N	Ristorante	393	2025-06-17 13:15:36.016556
706	Agriturismo Il Casale Bicocca	338 195 5699	giannetto54@hotmail.it	https://www.agriturismoilcasalebicocca.com/	Via Del Casale Bicocca, 48,00143 Roma RM	\N	https://www.facebook.com/Il-Casale-Bicocca-Azienda-agricola-e-Agriturismo-723218961088774	Ristorante;Agriturismo	628	2025-06-17 13:15:36.016556
707	Sicilia Bedda Sicily Food Lab	335 815 0416	info@siciliabeddasfl.com	https://www.siciliabeddasfl.com/	Via Giuseppe Ponzi, 5,00197 Roma RM	https://www.instagram.com/sicilia.bedda.sicilyfoodlab,https://www.instagram.com/sicilia.bedda.triestesalario	https://www.facebook.com/siciliabeddasfl,https://www.facebook.com/SiciliaBeddaTrieste	Ristorante	199	2025-06-17 13:15:36.016556
708	Il Borgo di Daniele Ristorante Pizzeria	335 783 5616	\N	http://www.ilborgodidaniele.com/	Via Tuscolana, 553,00181 Roma RM	\N	\N	Pizzeria;Ristorante	879	2025-06-17 13:15:36.016556
709	Enoteca e Taverna Capranica	335 758 1781	tavernacapranica@gmail.com,office@freeprivacypolicy.com	https://www.tavernacapranica.it/	Piazza Capranica, 104,00186 Roma RM	\N	https://www.facebook.com/freeprivacypolicy	Ristorante italiano;Caffè;Pizzeria;Negozio di vini	1451	2025-06-17 13:15:36.016556
710	RISTORANTE EUR	335 694 7971	piccininimarco@tiscali.it	https://www.ristoranteeur.it/	Via di Valleranello, 89,00128 Roma RM	https://www.instagram.com/ristorante_eur	https://www.facebook.com/profile.php?id=100076394850338	Ristorante;Parco giochi;Bar e grill;Ristorante per famiglie	405	2025-06-17 13:15:36.016556
711	Re Leone Ristorante Pizzeria Sala Giochi	335 694 7971	piccininimarco@tiscali.it	http://www.ristoranteeur.it/	Via di Valleranello, 91,00128 Roma RM	https://www.instagram.com/ristorante_eur	https://www.facebook.com/profile.php?id=100076394850338	Ristorante	120	2025-06-17 13:15:36.016556
712	La Nuova Napoletana Roma	335 601 6455	\N	\N	Via Antoniotto Usodimare, 34,00154 Roma RM	\N	\N	Pizzeria;Ristorante italiano	23	2025-06-17 13:15:36.016556
713	Pescheria Rossini	335 538 1123	prenotazione@pescheriarossini.it	http://www.pescheriarossini.it/	Viale Gioacchino Rossini, 48,00198 Roma RM	https://www.instagram.com/	https://www.facebook.com/PescheriaRossiniRoma	Ristorante di pesce;Ristorante;Punto di accesso Wi-Fi	485	2025-06-17 13:15:36.016556
714	Grazie a Dio è venerdi	335 228 894	ofarivar@gmail.com	http://www.grazieadioevenerdi.it/	Via dei Capocci, 1 RIONE MONTI angolo,Via Clementina, 13/14,00184 Roma RM	https://www.instagram.com/grazieadioevenerdi	https://www.facebook.com/pizzeriagrazieadioevenerdi	Pizzeria;Pizza da asporto;Ristorante;Ristorante per aperitivi	1590	2025-06-17 13:15:36.016556
715	Ristorarte Catering Roma	335 180 2334	ristorarte@live.it	http://www.ristorarteroma.it/	Via dei Frentani, 4,00185 Roma RM	\N	\N	Servizio di catering;Ristorante di cibo locale;Ristorante di cibo salutare;Ristorante italiano;Ristorante	25	2025-06-17 13:15:36.016556
716	MENSANA Masseria Urbana	334 994 3965	mensanamasseriaurbana@gmail.com	https://www.mensanamasseria.it/	Via di Pietralata, 138b,00158 Roma RM	\N	\N	Ristorante di cucina mediterranea;Locale specializzato in cocktail;Musica dal vivo	524	2025-06-17 13:15:36.016556
717	Sapori Burger Salad	334 991 7261	\N	\N	Via della Farnesina, 87,00135 Roma RM	\N	\N	Hamburger;Ristorante specializzato in colazioni;Caffetteria;Negozio di insalate pronte	168	2025-06-17 13:15:36.016556
718	Flaminio Istanbul Kebab	334 913 3539	\N	\N	Via Flaminia, 17,00196 Roma RM	\N	\N	Ristorante turco	359	2025-06-17 13:15:36.016556
719	Hosteria Pietro	334 832 5000	\N	\N	Via Pietro Gasparri, 32,00168 Roma RM	\N	\N	Ristorante romano	212	2025-06-17 13:15:36.016556
720	Zelda Ristorante	334 827 4680	\N	\N	Via Angelo Brunetti, 59,00186 Roma RM	\N	\N	Ristorante	201	2025-06-17 13:15:36.016556
721	Wasabi Sushi Concept	334 817 5891	\N	http://wasabisushiconcept.com/	Via Luigi Gaetano Marini, 79,00179 Roma RM	\N	https://www.facebook.com/WordPresscom	Ristorante giapponese	324	2025-06-17 13:15:36.016556
722	Carnesa - Churrascaria Brasiliana	334 793 1126	info@carnesa.it,privacy@gruppoomnia.it	https://www.carnesa.it/	Via Flaminia, 519,00191 Roma RM	https://www.instagram.com/_carnesa_	https://www.facebook.com/policies	Ristorante brasiliano	2995	2025-06-17 13:15:36.016556
723	Jacobà	334 765 5507	\N	\N	Via Guglielmo Calderini, 16,00196 Roma RM	\N	\N	Ristorante;Locale specializzato in cocktail	69	2025-06-17 13:15:36.016556
724	Tram Tracks	334 732 8705	info@rometramtracks.com	http://www.rometramtracks.com/	Piazza di Porta Maggiore, 138,00182 Roma RM	https://www.instagram.com/rometramtracks	https://www.facebook.com/RomeTramTracks	Ristorante	\N	2025-06-17 13:15:36.016556
725	Alcazar Garden	334 730 9936	\N	https://www.alcazarlive.it/alcazargarden/	Viale Guido Baccelli, 71,00153 Roma RM	\N	\N	Ristorante;Music club	14	2025-06-17 13:15:36.016556
726	MordiRoma - Mercato Nomentano	334 730 1833	info@mordiroma.it	https://www.mordiroma.it/	Piazza Alessandria,00198 Roma RM	https://www.instagram.com/mordi.roma	https://www.facebook.com/mordiroma2024	Ristorante romano	85	2025-06-17 13:15:36.016556
727	Le Jardin Potager	334 715 1614	info@lejardinpotager.it	http://www.lejardinpotager.it/	Via del Bel Poggio, 240,00143 Roma RM	https://www.instagram.com/lejardinpotager,https://www.instagram.com/matrimoniocom	https://www.facebook.com/LeJardinPotagerRoma,https://www.facebook.com/matrimoniocom	Ristorante;Spazio per eventi;Ristorante italiano;Location per matrimoni	811	2025-06-17 13:15:36.016556
728	Caligola Osteria Sincera	334 682 3779	info@caligolaosteriasincera.it,caligolaosteriasincera@gmail.com	https://www.caligolaosteriasincera.it/	Via Leone IV, 123,00192 Roma RM	https://www.instagram.com/caligola.osteriasincera	\N	Ristorante	567	2025-06-17 13:15:36.016556
729	Exe Club	334 383 4180	info@exeroma.it,pec-futuresrl@legalmail.it	http://www.exeroma.it/	Viale della Civiltà Romana, 1,00144 Roma RM	https://www.instagram.com/exeromaofficial	https://www.facebook.com/exeromaofficial	Ristorante;Ristorante con buffet;Discoteca;Musica dal vivo;Locale notturno	777	2025-06-17 13:15:36.016556
730	A Casa Tua	334 374 6217	\N	\N	Largo Angelicum, 3,00184 Roma RM	\N	\N	Ristorante	248	2025-06-17 13:15:36.016556
731	EOS The Sushi Temple	334 366 6716	info@eossushi.it	https://eossushi.it/	Piazza dell'Emporio, 22-28,00153 Roma RM	https://www.instagram.com/eossushi	\N	Ristorante di sushi	2678	2025-06-17 13:15:36.016556
732	Sacro Trattoria Agricola	334 348 2826	\N	https://sacro.superbexperience.com/?fbclid=PAZXh0bgNhZW0BMQABptej1XK_gSbWFqTLFDRjtUKPvLafShq8kSaInf4trGRWWWZvfQt8Ac0WUA_aem_AeAY08K6u0nXu3NXmdyTp4I8kGooS8FapmHQIo-g3WRc2S3ejSBI0pFJcjrkJo1Vhn8	Via dei Campi Flegrei, 55,00141 Roma RM	\N	\N	Ristorante italiano	82	2025-06-17 13:15:36.016556
733	bar ristorante sala feste dabliu eur	334 341 1791	salafestedabliueur@gmail.com	http://www.salafestedabliueur.com/	Viale Egeo, 98,00144 Roma RM	\N	https://www.facebook.com/festedabliu	Organizzatore di feste;Pizzeria;Ristorante;Steakhouse	4	2025-06-17 13:15:36.016556
734	Giulia Antica Tradizione	334 319 6146	\N	https://www.giuliaanticatradizione.com/	Via Enea, 60/62,00181 Roma RM	\N	\N	Ristorante romano	92	2025-06-17 13:15:36.016556
735	Zeldina	334 292 9110	\N	\N	Piazza Euclide, 34d,00197 Roma RM	\N	\N	Ristorante italiano	232	2025-06-17 13:15:36.016556
736	Breccia - Trattoria Moderna	334 156 6953	brecciabistrot@gmail.com	http://www.brecciabistrot.com/	Via Nomentana, 57-59-61,00198 Roma RM	https://www.instagram.com/brecciabistrot,https://www.instagram.com/519522125107875	https://www.facebook.com/brecciabistrot,https://www.facebook.com/plugins,https://www.facebook.com/adpreferences	Ristorante	906	2025-06-17 13:15:36.016556
737	Morfar Empanadas Argentinas	334 120 2697	\N	\N	Via Gabriello Chiabrera, 162,00145 Roma RM	\N	\N	Ristorante	73	2025-06-17 13:15:36.016556
738	Il Cucinotto al 46	333 996 0898	\N	\N	Box 46,Via Catania, 70,00161 Roma RM	\N	\N	Ristorante	3	2025-06-17 13:15:36.016556
739	Verso Sera	333 863 2849	\N	\N	P.zza del Biscione, 84,00186 Roma RM	\N	\N	Ristorante romano	1419	2025-06-17 13:15:36.016556
740	Ristorante Nuovo Gusto	333 836 7681	\N	\N	Via delle Idrovore della Magliana, 93,00148 Roma RM	\N	\N	Ristorante	53	2025-06-17 13:15:36.016556
741	Oltre Il Giardino	333 827 8419	oiglocation@gmail.com,info@oltreilgiardino.it	http://www.oltreilgiardinoeventi.com/	Via dei Metelli, 16,00178 Roma RM	https://www.instagram.com/oltreilgiardinoeventi	https://www.facebook.com/oltreilgiardino16	Impresa di organizzazione di eventi;Ristorante	219	2025-06-17 13:15:36.016556
742	Paco Bistrot	333 786 6734	info@pacobistrot.it	https://pacobistrot.it/	Viale Parioli, 206,00197 Roma RM	https://www.instagram.com/paco.bistrot	https://www.facebook.com/profile.php?id=61552585681422	Ristorante	108	2025-06-17 13:15:36.016556
743	Fooding Srl	333 763 1003	\N	\N	Via Edoardo Amaldi, 342,00134 Roma RM	\N	\N	Servizio di catering;Corsi di formazione per adulti;Fornitore di alimenti e bevande per la ristorazione;Organizzatore di eventi;Ristorante italiano;Cucina italiana meridionale	7	2025-06-17 13:15:36.016556
744	CONCIABOCCA	333 706 0065	\N	http://www.conciabocca.it/	Via Rubattino, 22,00153 Roma RM	https://www.instagram.com/conciabocca	https://www.facebook.com/conciabocca	Ristorante	289	2025-06-17 13:15:36.016556
745	Ristorante Briseide	333 533 3070	andreademartinisdev@gmail.com	http://ristorantebriseide.it/	Piazzale delle Medaglie d'Oro, 22,00136 Roma RM	https://www.instagram.com/briseide_ristorante	\N	Ristorante	43	2025-06-17 13:15:36.016556
746	La Perla dell'Asia	333 450 4216	\N	https://www.facebook.com/La-Perla-Dell-Asia-102525018622306	Via Simone Mosca, 62,00168 Roma RM	\N	\N	Ristorante asiatico	125	2025-06-17 13:15:36.016556
747	Aroma Flaminio	333 439 0814	\N	https://it-it.facebook.com/AromaOsteriaFlaminio/	Lungotevere Flaminio, 62/d,00196 Roma RM	\N	\N	Ristorante	533	2025-06-17 13:15:36.016556
748	Amazonia Piazza Bologna	333 333 8326	\N	https://amazoniasushi.it/	Via Michele di Lando, 20,00162 Roma RM	https://www.instagram.com/amazonia.sushiyamor	\N	Ristorante	359	2025-06-17 13:15:36.016556
749	GG & Beer	333 320 8447	\N	\N	Via Paolo Buzzi, 28,00143 Roma RM	\N	\N	Diner;Fornaio;Negozio di birra;Negozio di formaggi;Locale specializzato in cocktail;Fast food;Ristorante per celiaci;Ristorante vegano;Ristorante vegetariano	398	2025-06-17 13:15:36.016556
750	Brace e Gusto	333 320 6215	\N	http://www.bracegusto.it/	Vle Tirreno, 64,00141 Roma RM	\N	\N	Ristorante	466	2025-06-17 13:15:36.016556
751	La Mescita	333 301 5847	info@enotecalamescita.it	http://www.enotecalamescita.it/	Via Luigi Fincati, 44,00154 Roma RM	\N	\N	Enoteca;Ristorante per aperitivi	538	2025-06-17 13:15:36.016556
752	Trattoria Guerra	333 298 6996	\N	https://www.facebook.com/Trattoria-Guerra-1538854733063248/	Via Eleonora d'Arborea, 5,00162 Roma RM	\N	\N	Ristorante	673	2025-06-17 13:15:36.016556
753	Due Rive S.r.L.	333 295 7748	\N	\N	Piazza Antonio Mancini, 14,00196 Roma RM	\N	\N	Ristorante;Bar	3	2025-06-17 13:15:36.016556
754	Giaró Gusto	333 294 1999	info@giarogusto.it	http://www.giarogusto.it/	Via Appia Nuova, 799,00178 Roma RM	\N	\N	Ristorante di pesce	218	2025-06-17 13:15:36.016556
755	Achilli al D.O.M	333 217 9279	\N	http://www.achilli.restaurant/	Via Giulia, 131,00186 Roma RM	https://www.instagram.com/achillialparlamento	https://www.facebook.com/AchilliAlParlamento	Ristorante;Bar;Terrazza panoramica	25	2025-06-17 13:15:36.016556
756	Ristorante Riccioli d'Oro	331 809 7135	cafert@example.com	https://www.ristorantericciolidoro.it/	Via Conca d'Oro, 38,00141 Roma RM	https://www.instagram.com/ristorantericciolidoro	https://www.facebook.com/p	Ristorante italiano	182	2025-06-17 13:15:36.016556
757	Serafino	331 807 8806	info@serafinoroma.it,contact@mysite.com,infoserafinoroma@gmail.com	https://www.serafinoroma.it/	Via di Casal del Marmo, 228,00135 Roma RM	https://www.instagram.com/serafino_roma	https://www.facebook.com/ristoranteserafino	Ristorante	143	2025-06-17 13:15:36.016556
758	La Mangiatoia	331 788 1207	\N	https://www.lamangiatoiaroma.it/	V. dei Due Ponti, 181,00189 Roma RM	\N	https://www.facebook.com/lamangiatoiaroma	Pizzeria;Ristorante	648	2025-06-17 13:15:36.016556
759	La Torre Sporting Club	331 738 1550	info@latorresportingclub.it,latorresportingclub@gmail.com	https://www.latorresportingclub.it/	Vicolo dell'Acquedotto Felice, 459,00178 Roma RM	https://www.instagram.com/latorresporting	https://www.facebook.com/LaTorreSportingClubAsd	Ristorante;Centro sport di avventura;Bar;Bistrò;Spazio per eventi;Campo da calcetto;Campo da gioco;Complesso sportivo;Piscina;Club di tennis	649	2025-06-17 13:15:36.016556
760	Volpetti Salumeria Storica	331 655 1653	info@volpettiroma.it	http://www.volpettiroma.it/	Via Nomentana, 285,00198 Roma RM	https://www.instagram.com/volpettiroma.villatorlonia,https://www.instagram.com/1896641480634370	https://www.facebook.com/profile.php?id=100085702880161,https://www.facebook.com/policies	Ristorante;Bistrò;Ristorante di cibo locale;Gastronomia;Ristorante di cibo salutare;Negozio di cibi naturali;Negozio di prodotti alimentari per gourmet;Enoteca	143	2025-06-17 13:15:36.016556
761	Numa al banco	331 632 0661	20info@numaroma.it	https://www.numaalcirco.it/terrazza-termini/	Terrazza Termini,Via Giovanni Giolitti, 2,00185 Roma RM	https://www.instagram.com/numaalbanco,https://www.instagram.com/numaalcirco.it	https://www.facebook.com/Numaalbanco,https://www.facebook.com/numaalcirco.it	Ristorante italiano	100	2025-06-17 13:15:36.016556
763	Mi Mar Ristorante	331 458 0534	\N	https://www.instagram.com/mimar.ristorante/	Via di Pietralata, 189,00158 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/mimar.ristorante,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante di pesce	168	2025-06-17 13:15:36.016556
764	Mortacci - Banda Aperitivo	331 454 5621	\N	\N	Via Annia Regilla, 138,00178 Roma RM	\N	\N	Ristorante;Bar;Bistrò;Bar caffè;Zona ristorazione;Lounge;Locale specializzato in cocktail;Ristorante per aperitivi;Enoteca	72	2025-06-17 13:15:36.016556
765	DODO Retro Black Beat	331 423 3329	\N	\N	Via Padova, 47,00161 Roma RM	\N	\N	Locale notturno;Ristorante per aperitivi	37	2025-06-17 13:15:36.016556
766	Falpesca Pescheria e Ristopescheria	331 402 6182	\N	https://www.facebook.com/FalpescaSAS/	Via Virgilio Talli, snc,00139 Roma RM	\N	\N	Ristorante di pesce	490	2025-06-17 13:15:36.016556
767	80Voglia Ristorante Pizzeria SKYBar	331 285 6397	\N	https://www.80voglia.pizza/	Via Adrianopoli, 80,00188 Roma RM	\N	\N	Pizzeria;Caffè;Ristopub;Locale per il karaoke;Bar con musica dal vivo;Pokè bar;Ristorante	76	2025-06-17 13:15:36.016556
768	O Rei do Marisco	331 282 1828	fabio.m@funnelconsulting.it,dilallofrancesca@gmail.com,example@example.com	http://oreidomarisco.it/	Via Eleonora d'Arborea, 22,00162 Roma RM	https://www.instagram.com/oreidomarisco_ita	https://www.facebook.com/oreidomarisco.it	Ristorante	294	2025-06-17 13:15:36.016556
769	Saxò Ristorante	331 186 3077	prenotazioni.saxo@gmail.com,ristorantecasalone@gmail.com	https://www.ristorantesaxo.it/	Via di Quarto Peperino, 9,00188 Roma RM	https://www.instagram.com/saxo.ristorante,https://www.instagram.com/legal	https://www.facebook.com/saxo.ristorante	Ristorante;Bar;Specialità carne alla griglia;Musica dal vivo;Pizzeria	2581	2025-06-17 13:15:36.016556
770	Fase - Cucina Spontanea	331 126 4351	info@faserestaurant.it	https://faserestaurant.it/	Via Muggia, 14,00195 Roma RM	https://www.instagram.com/faseroma	\N	Ristorante	67	2025-06-17 13:15:36.016556
771	La Fonte del Tramezzino	329 956 3252	\N	https://www.facebook.com/lafontedeltramezzino1979/	Via Cesare Baronio, 71-73,00179 Roma RM	\N	\N	Ristorante	1237	2025-06-17 13:15:36.016556
772	TAVERNA VARCHI	329 840 3065	\N	https://taverna-varchi.eatbu.com/?lang=it	Via Benedetto Varchi, 3,00179 Roma RM	\N	\N	Ristorante	158	2025-06-17 13:15:36.016556
773	Shabbat Box kosher food	329 804 4073	assistenza@webador.it,info@shabbatboxrome.it	http://www.shabbatboxrome.it/	Viale Libia, 58,00199 Roma RM	https://www.instagram.com/shabbatbox__rome	https://www.facebook.com/profile.php?id=61551081864588	Ristorante kosher	12	2025-06-17 13:15:36.016556
774	Bisteccheria "Da Baffo" dal 1994 UNICA SEDE	329 626 1635	\N	\N	Via dei Fulvi, 8,00174 Roma RM	\N	\N	Specialità carne alla griglia;Ristorante italiano;Ristorante specializzato in piatti di carne;Ristorante;Ristorante romano	1934	2025-06-17 13:15:36.016556
775	Manifattura Mare e Miscele	329 601 7191	\N	https://manifattura.my.canva.site/https-wa-me	L. Attilio Mussino, 12,00127 Roma RM	\N	\N	Ristorante;Ristorante di pesce	211	2025-06-17 13:15:36.016556
776	Ristorante Il Garigliano	329 416 5265	\N	\N	Via Garigliano, 70A,00198 Roma RM	\N	\N	Ristorante;Servizio di catering	420	2025-06-17 13:15:36.016556
777	Terzo tempo pizzeria	329 203 4127	\N	\N	Via delle Canossiane, 10,00135 Roma RM	\N	\N	Ristorante	25	2025-06-17 13:15:36.016556
778	Circus food & drink	329 167 2024	privacy@18months.it	https://www.stardustvillage.it/p/menu	Via del Pianeta Urano, 60,00144 Roma RM	\N	\N	Fast food;Ristorante	114	2025-06-17 13:15:36.016556
779	Il Gaudio Ristorante Roma San Lorenzo	329 154 8556	info@ilgaudio.it	https://www.ilgaudio.it/	Via dei Volsci, 59,00185 Roma RM	https://www.instagram.com/ilgaudioristorante	https://www.facebook.com/ilgaudioristorante	Ristorante	348	2025-06-17 13:15:36.016556
780	Ristorante Anzuini	329 035 4040	\N	https://www.facebook.com/anzuini.vineria/	Viale Europa, 276,00144 Roma RM	\N	\N	Ristorante italiano	228	2025-06-17 13:15:36.016556
781	Roma Halal Restaurant Pizzeria	328 822 3867	\N	\N	Via Daniele Manin,00185 Roma RM	\N	\N	Ristorante di halal	32	2025-06-17 13:15:36.016556
782	Istanbul Doner	328 811 6451	\N	http://istanbul-doner-3215375.iehours.com/it	Via Giovanni Giolitti, 89/91,00185 Roma RM	\N	https://www.facebook.com/sharer	Ristorante	541	2025-06-17 13:15:36.016556
783	Ristorante Pizzeria Sofia	328 778 0404	\N	http://ristorantepizzeriasofia.it/	Via Gaeta, 56,00185 Roma RM	\N	\N	Ristorante	420	2025-06-17 13:15:36.016556
784	Osteria Mazzalupetta	328 736 7015	\N	https://instagram.com/osteriamazzalupetta?igshid=YmMyMTA2M2Y=	Via Santi Martiri di Selva Candida, 14,00166 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/osteriamazzalupetta,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante	54	2025-06-17 13:15:36.016556
785	7 Seven Lanka	328 673 7142	\N	\N	Via Merulana, 226,00184 Roma RM	\N	\N	Ristorante dello Sri Lanka;Ristorante indiano	459	2025-06-17 13:15:36.016556
786	Chicken Hut	328 617 1314	\N	http://www.chickenhuteurope.com/	Viale Pinturicchio, 33,00196 Roma RM	\N	\N	Pizzeria;Fast food;Negozio di kebab;Ristorante	217	2025-06-17 13:15:36.016556
787	Bar Trattoria Da Silvan	328 535 2882	\N	\N	Largo Eduardo Talamo, 6,00185 Roma RM	\N	\N	Ristorante romano	399	2025-06-17 13:15:36.016556
788	Bombo Parioli	328 404 9667	info@bombovoglioesserefelice.it	https://bombovoglioesserefelice.it/	Viale Maresciallo Pilsudski, 44,00197 Roma RM	https://www.instagram.com/bombo_parioli	https://www.facebook.com/bomboparioli	Ristorante;Locale specializzato in cocktail;Ristorante per aperitivi	39	2025-06-17 13:15:36.016556
789	Fishing Club	328 404 8822	info@ristorantefishingclub.it,info@easycatering.net	https://ristorantefishingclub.it/	al 2° Piano nel Centro Commerciale Maximo,Via Laurentina, 865,00143 Roma RM	https://www.instagram.com/fishingclub_ristorante	https://www.facebook.com/ristorantefishingclub	Ristorante di pesce	240	2025-06-17 13:15:36.016556
790	Nameless - Bistrology	328 401 0781	\N	\N	Via Luigi Tosti, 51,00179 Roma RM	\N	\N	Ristorante;Locale specializzato in cocktail;Enoteca	119	2025-06-17 13:15:36.016556
791	Ristorante Ottavio	328 355 9581	\N	\N	Via di S. Croce in Gerusalemme, 9,00185 Roma RM	\N	\N	Ristorante di pesce	451	2025-06-17 13:15:36.016556
792	Circolo Degli Illuminati	328 346 4266	\N	https://www.circolodegliilluminati.it/	Via Giuseppe Libetta, 1,00154 Roma RM	https://www.instagram.com/circoloilluminati	https://www.facebook.com/CircoloDegliIlluminatiRoma,https://www.facebook.com/circolodegliagrumi	Ristorante;Discoteca	2029	2025-06-17 13:15:36.016556
793	Azienda Cucineria	328 346 4266	info@aziendacucineria.com	http://www.aziendacucineria.com/	Via Giuseppe Libetta, 3,00154 Roma RM	https://www.instagram.com/azienda.cucineria	https://www.facebook.com/aziendacucineria	Ristorante italiano	315	2025-06-17 13:15:36.016556
794	Er Polpetta dal 1987	328 312 7909	\N	\N	Via di Tor Millina, 24,00186 Roma RM	\N	\N	Ristorante romano	1659	2025-06-17 13:15:36.016556
795	Hic - Vizi & Sfizi	328 312 5472	\N	https://www.facebook.com/Hicviziesfizi	Via Pietro Gasparri, 99,00168 Roma RM	\N	\N	Birreria;Ristorante per aperitivi;Sala da tè;Enoteca	117	2025-06-17 13:15:36.016556
796	Enoteca Il Melograno	328 234 9140	\N	http://www.facebook.com/melogranogarbatella/	Viale Guglielmo Massaia, 9,00154 Roma RM	\N	\N	Ristorante;Servizio di catering;Enoteca;Negozio di vini	109	2025-06-17 13:15:36.016556
830	Pepenero Pinseria & Cucina	392 340 7936	\N	\N	Via di Tor Pignattara, 76,00177 Roma RM	\N	\N	Pizzeria;Specialità carne alla griglia;Ristorante	571	2025-06-17 13:15:36.016556
797	Raquel Alma Experience	328 197 2905	raquel.roma2023@gmail.com,uel.roma2023@gmail.com	https://restaurante.covermanager.com/raquel-alma-experience/	Via Ernesto Monaci, 13D,00161 Roma RM	https://www.instagram.com/raquel_almaexperience_	https://www.facebook.com/people	Ristorante brasiliano;Locale specializzato in cocktail;Ristorante fusion;Ristorante;Ristorante di sushi	141	2025-06-17 13:15:36.016556
798	Bull Steak	328 127 2099	info@scriptaimago.com	http://www.bullsteak.it/	Viale di Porta Ardeatina, 114/115,00154 Roma RM	\N	https://www.facebook.com/bullsteakroma,https://www.facebook.com/privacy/explanation	Steakhouse;Barbecue;Specialità carne alla griglia;Ristorante italiano	2033	2025-06-17 13:15:36.016556
799	Taliani Roma	327 899 3543	\N	https://talianiroma.it/	Via Genova, 26,00184 Roma RM	https://www.instagram.com/talianiroma__	https://www.facebook.com/talianiromabar	Ristorante;Pasticceria;Bar caffè	964	2025-06-17 13:15:36.016556
800	Il gusto nel parco	327 888 3059	\N	\N	Via Appia Pignatelli, 454,00178 Roma RM	\N	\N	Ristorante	7	2025-06-17 13:15:36.016556
801	DK33 Ristorante Eur	327 792 4500	\N	https://www.dk33.it/	Via Oslo, 11/13,00144 Roma RM	https://www.instagram.com/dk33fontenuova,https://www.instagram.com/dk33eur	https://www.facebook.com/DK33889	Ristorante	118	2025-06-17 13:15:36.016556
802	DK33 Ristorante Eur	327 792 4500	\N	https://www.dk33.it/	Via Oslo, 11/13,00144 Roma RM	https://www.instagram.com/dk33fontenuova,https://www.instagram.com/dk33eur	https://www.facebook.com/DK33889	Ristorante	118	2025-06-17 13:15:36.016556
803	SMILZO	327 662 0013	\N	http://wwe.smilzoroma.it/	Via Valerio Publicola, 143,00174 Roma RM	\N	\N	Ristorante;Birreria all'aperto;Salumeria;Hamburger	534	2025-06-17 13:15:36.016556
804	Exe Roma	327 639 8956	info@exeroma.it,pec-futuresrl@legalmail.it	http://www.exeroma.it/	Piazza Guglielmo Marconi, 9,Obelisco Eur,00144 Roma RM	https://www.instagram.com/exeromaofficial	https://www.facebook.com/exeromaofficial	Discoteca;Ristorante con buffet;Ristorante italiano;Musica dal vivo;Locale notturno	195	2025-06-17 13:15:36.016556
805	Mojito Sushi	327 616 9222	info@mojitosushi.it	https://www.mojitosushi.it/	Via Padova, 55/57,00161 Roma RM	https://www.instagram.com/mojitosushiroma,https://www.instagram.com/legal	https://www.facebook.com/Mojitosushi	Ristorante di sushi	2492	2025-06-17 13:15:36.016556
806	Carter Oblio	327 459 1652	info@carteroblio.com,prenotazioni@carteroblio.com	https://www.carteroblio.com/	Via Giuseppe Gioachino Belli, 21,00193 Roma RM	https://www.instagram.com/carteroblio	https://www.facebook.com/ristorantecarteroblio	Ristorante	461	2025-06-17 13:15:36.016556
807	La Casa Iberica Roma	327 452 8711	info@lacasaiberica.it,marketing@lacasaiberica.it	https://lacasaiberica.it/	Viale Parioli, 144,00197 Roma RM	https://www.instagram.com/lacasaiberica	https://www.facebook.com/lacasaibericamilano	Ristorante spagnolo	38	2025-06-17 13:15:36.016556
808	Sakura Ramen	327 404 8181	\N	\N	Viale Furio Camillo, 7,00181 Roma RM	\N	\N	Ristorante giapponese	264	2025-06-17 13:15:36.016556
809	Taku Perú	327 386 5260	\N	\N	Via Fratelli Gualandi, 5,00135 Roma RM	\N	\N	Ristorante peruviano	16	2025-06-17 13:15:36.016556
810	Kimi Sushi Experience	327 341 2345	\N	https://www.kimisushi.it/	Via della Lega Lombarda, 48C,00162 Roma RM	\N	\N	Ristorante di sushi	782	2025-06-17 13:15:36.016556
811	Osteria spartaco	327 296 8769	\N	\N	Piazza largo spartaco, 22/23,Piazza largi spartaco, 22/23,00174 Roma RM	\N	\N	Ristorante romano	91	2025-06-17 13:15:36.016556
812	Il Punto - Caffarella	327 174 7986	\N	http://ilpuntocaffarella.it/	Via Lidia, 30,00179 Roma RM	https://www.instagram.com/ilpuntocaffarella	https://www.facebook.com/IlPuntoCaffarella	Pizzeria;Ristorante	185	2025-06-17 13:15:36.016556
813	Sùshitalo - Sapore Italiano - Sushi e Ravioleria	327 095 3747	sushitaloexperience@gmail.com	http://sushitalo.com/	Via di Torrevecchia, 124/c,00168 Roma RM	\N	\N	Ristorante;Ristorante fusion	74	2025-06-17 13:15:36.016556
814	Annapoorna India - Ristorante Indiano a Roma	324 795 6933	\N	https://www.facebook.com/annapoornaristoranteindiano/	Via Emanuele Filiberto, 136,00185 Roma RM	\N	\N	Ristorante indiano	511	2025-06-17 13:15:36.016556
815	La Fata Ignorante - Rooftop Restaurant & Bar	324 747 4306	\N	http://www.lafataignorante.it/	Via Firenze, 8,00184 Roma RM	\N	https://www.facebook.com/sharer.php?u=https%3A%2F%2Fwww.lafataignorante.it%2F	Ristorante italiano;Ristorante	953	2025-06-17 13:15:36.016556
816	Ristorante Le Bantù ROMA	324 624 3159	lebantu.roma@gmail.com,info@localweb.it	http://ristorantelebantu.it/	Via Montebello, 73/75,00185 Roma RM	https://www.instagram.com/ristorante_le_bantu	https://ne-np.facebook.com/lebanturoma	Ristorante africano;Ristopub	149	2025-06-17 13:15:36.016556
817	Ristorante e Pizzeria ''SAPORI DI ROMA''	324 601 6249	\N	https://www.facebook.com/Sapori-di-Roma-103679895127083	Via Principe Amedeo, 70A,00185 Roma RM	\N	\N	Ristorante italiano	1687	2025-06-17 13:15:36.016556
818	Rico Perú ristorante latinoamericano	324 599 5635	\N	\N	Via Emanuele Filiberto, 279,00185 Roma RM	\N	\N	Ristorante latinoamericano	150	2025-06-17 13:15:36.016556
819	SATORU Sushi Garden	324 077 8786	\N	https://satorusushi.it/	Piazza Azolino Hazon, 4,00144 Roma RM	\N	\N	Ristorante giapponese	116	2025-06-17 13:15:36.016556
820	Osteria 22quattro	320 962 5929	info@osteria22quattro.it	https://www.osteria22quattro.it/	Via Vetulonia, 52,00183 Roma RM	\N	https://it-it.facebook.com/pages/Osteria-22quattro/299260773433171	Ristorante italiano	842	2025-06-17 13:15:36.016556
821	Almus 497 Pizzeria / Hamburgeria ( Ex Siesta)	320 954 6400	\N	https://almus497.eatbu.com/	Via Pontina, 497,00128 Roma RM	\N	\N	Ristorante	57	2025-06-17 13:15:36.016556
822	Greeat - eat well. live well (Trieste)	320 882 2541	\N	http://greeat.it/	Via Bellinzona, 23,00198 Roma RM	https://www.instagram.com/greeat.official	https://www.facebook.com/greeat.official	Ristorante di cibo salutare	48	2025-06-17 13:15:36.016556
823	Food Of Roma & India	320 495 2704	\N	\N	Via La Marmora, 10-12,00185 Roma RM	\N	\N	Ristorante	145	2025-06-17 13:15:36.016556
824	Istanbul Kebab Pizza Roma	320 347 4034	\N	\N	Largo Arenula, 21,00186 Roma RM	\N	\N	Ristorante;Ristorante turco	372	2025-06-17 13:15:36.016556
825	Caffè Nemorense	320 325 4234	\N	\N	Parco Virgiliano,Via Nemorense,00199 Roma RM	\N	\N	Bar;Caffetteria;Parco comunale;Ristorante per aperitivi	417	2025-06-17 13:15:36.016556
826	Nerone Pesce	320 070 3093	\N	https://danerone.it/	Via Conca d'Oro, 180,00141 Roma RM	\N	\N	Ristorante di pesce	914	2025-06-17 13:15:36.016556
827	PAPÀ NON VOLE Osteria Romana	393 632 0145	info@papanonvole.it,alterego-srls@legalmail.it	https://papanonvole.it/	Via Tuscolana, 454,00179 Roma RM	https://www.instagram.com/papanonvole.ristopub,https://www.instagram.com/papanonvole.osteria	https://www.facebook.com/PapaNonVoleOsteriaRomana,https://www.facebook.com/106657808393861_681098844286183,https://www.facebook.com/106657808393861,https://www.facebook.com/sharer,https://www.facebook.com/106657808393861_675267511535983,https://www.facebook.com/106657808393861_674545848274816,https://www.facebook.com/106657808393861_638744618521606,https://www.facebook.com/106657808393861_591298533266215,https://www.facebook.com/106657808393861_591298326599569,https://www.facebook.com/106657808393861_591298089932926,https://www.facebook.com/106657808393861_591297806599621,https://www.facebook.com/106657808393861_591297649932970,https://www.facebook.com/106657808393861_591296779933057	Ristorante romano;Birreria;Ristopub;Hamburger;Pub;Ristorante;Paninoteca	381	2025-06-17 13:15:36.016556
828	Homade	393 526 7998	\N	\N	Via Egerio Levio, 24,00174 Roma RM	\N	\N	Ristorante italiano	\N	2025-06-17 13:15:36.016556
831	Fort Apache Capannelle	392 214 6605	\N	http://www.fortapacheitalia.it/	Via delle Capannelle, 104,00178 Roma RM	\N	\N	Ristorante;Pizzeria;Steakhouse	1864	2025-06-17 13:15:36.016556
832	OSTERIA DEGLI STOLTI	392 197 5460	prenota.ods@gmail.com,info@osteriadeglistolti.com,prenota@osteriadeglistolti.com	http://www.osteriadeglistolti.it/	Via Natale Palli, 28,00177 Roma RM	https://www.instagram.com/osteriadeglistolti	https://www.facebook.com/osteriadeglistolti	Ristorante romano;Bar;Birreria;Locale specializzato in cocktail;Caffetteria;Pizzeria;Ristorante vegano;Enoteca	410	2025-06-17 13:15:36.016556
833	Fraschetterica Vini e Taglieri	392 110 7141	\N	https://www.facebook.com/fraschettERICA	P.za Riccardo Balsamo Crivelli, 9-10,00159 Roma RM	\N	\N	Ristorante;Birreria;Hamburger;Pub;Ristorante per aperitivi	107	2025-06-17 13:15:36.016556
834	THE LOFT	392 093 5283	\N	https://wa.me/393920935283	Via Leone IV, 34,00192 Roma RM	https://www.instagram.com/whatsapp	https://www.facebook.com/brand,https://www.facebook.com/business	Bistrò;Ristorante	1060	2025-06-17 13:15:36.016556
835	Quel che c’è laboratorio Di Cucina	391 778 6748	\N	\N	Via Torino, 129,00184 Roma RM	\N	\N	Ristorante	1409	2025-06-17 13:15:36.016556
836	AllAlberone - Cucina con Cantina	391 712 7198	info@allalberone.it	http://www.allalberone.it/	Via Francesco Valesio, 5,00179 Roma RM	https://www.instagram.com/allalberone	https://www.facebook.com/allalberone	Ristorante	266	2025-06-17 13:15:36.016556
837	一餐厅 罗马 One Restaurant	389 950 4709	\N	https://www.onerestaurantroma.com/	via Tuscolana 623,Via Tuscolana, 621,00174 Roma RM	\N	\N	Ristorante haute cuisine;Ristorante cinese;Ristorante del Sichuan;Ristorante di sushi	517	2025-06-17 13:15:36.016556
838	Allahor Dan Restaurant E Fast Food Roma	389 948 8652	\N	\N	Via della Marranella, 72/A,00176 Roma RM	\N	\N	Ristorante	35	2025-06-17 13:15:36.016556
839	Road Mama Roma	389 625 0025	\N	\N	Viale Tito Labieno, 121,00174 Roma RM	\N	\N	Pizzeria;Specialità carne alla griglia;Hamburger;Ristorante italiano;Pizza da asporto;Pub;Ristorante;Ristorante romano;Paninoteca;Ristorante per aperitivi	1068	2025-06-17 13:15:36.016556
840	I Love Poke Cinecittà Due	389 592 5375	\N	https://ilovepoke.it/	Viale Palmiro Togliatti,00173 Roma RM	https://www.instagram.com/ilovepoke.official	https://www.facebook.com/ilovepoke.official	Ristorante hawaiano	95	2025-06-17 13:15:36.016556
841	Rattu's Kebab & Indian Food	389 584 4415	dpo@citypantry.com,privacy@menulog.com,privacy@just-eat.com,privacy-concerns@takeaway.com	https://www.justeat.it/restaurants-rattus-kebab-fastfood-roma/	Via dei Monti Tiburtini, 490,00157 Roma RM	https://www.instagram.com/justeat_it,https://www.instagram.com/policies	https://www.facebook.com/justeatitaly	Fast food;Ristorante indiano	131	2025-06-17 13:15:36.016556
842	Irish Pub Dervock Storica Birreria Montesacro	389 042 3069	\N	\N	Via Valsolda, 37,00141 Roma RM	\N	\N	Birreria;Birreria all'aperto;Ristorante;Paninoteca	358	2025-06-17 13:15:36.016556
843	Casa Tuscolo - Ristorante & Bar	389 024 4348	\N	https://www.facebook.com/share/1LVuUiuNao/	Via della Batteria di Porta Furba, 29,00181 Roma RM	\N	\N	Bistrò;Bar;Ristorante	22	2025-06-17 13:15:36.016556
844	Lian Club	388 954 9899	info.lianclub@gmail.com	https://www.lianroma.com/	Via Nomentana, 1111,00137 Roma RM	https://www.instagram.com/lianclub.official,https://www.instagram.com/17841409263783752	https://www.facebook.com/lianofficial	Ristorante;Sala eventi;Locale specializzato in cocktail;Spazio per eventi;Pizzeria;Locale notturno	43	2025-06-17 13:15:36.016556
845	Dolce	388 864 6993	info@dolce-roma.com	http://www.dolce-roma.com/	Via Tripolitania, 4,00199 Roma RM	https://www.instagram.com/ristorantedolceroma,https://www.instagram.com/qodeinteractive	https://www.facebook.com/ristorantedolceroma,https://www.facebook.com/QodeInteractive	Ristorante	4511	2025-06-17 13:15:36.016556
846	Alma Criolla	388 492 2931	carlo3005@gmail.com,almacriolla.it@gmail.com,info@localweb.it	http://almacriolla.it/	Via Ponzio Cominio, 67,00175 Roma RM	\N	https://www.facebook.com/almacriollaroma	Ristorante peruviano	496	2025-06-17 13:15:36.016556
847	Tex Bar Roma	388 308 3664	\N	\N	Via Tuscolana, 1826,00173 Roma RM	\N	\N	Ristorante per aperitivi;Caffè	340	2025-06-17 13:15:36.016556
848	Sixty Cafè Roma	388 117 9820	\N	https://www.facebook.com/Sixty-Cafe-291063864321190/	Via delle Cave, 60,00181 Roma RM	\N	\N	Ristorante per aperitivi;Caffè;Ristorante	50	2025-06-17 13:15:36.016556
849	Bobby Kebab Maxi Chicken-American	380 712 5732	\N	\N	Metro,Via del Pettirosso, 6/C,00169 Roma RM	\N	\N	Negozio di kebab;Ristorante	209	2025-06-17 13:15:36.016556
850	Nero di Seppia Roma	380 685 7936	info@nerodiseppia.com	https://nerodiseppia.com/	Via Valdinievole, 61,00141 Roma RM	https://www.instagram.com/ristorantenerodiseppia,https://www.instagram.com/legal	https://www.facebook.com/116727798361485	Ristorante di pesce	373	2025-06-17 13:15:36.016556
851	Dietrolangolo	380 641 3712	\N	http://www.facebook.com/dietrolangoloroma	Via Jacopo Ferretti, 2,00137 Roma RM	\N	\N	Ristorante	370	2025-06-17 13:15:36.016556
852	Latin Bar	380 596 3951	\N	\N	Via dei Quintili, 89,00175 Roma RM	\N	\N	Ristorante peruviano	57	2025-06-17 13:15:36.016556
853	Mangiomania	380 520 5944	\N	\N	Piazza Leonardo Sciascia, 52,00137 Roma RM	\N	\N	Ristorante	4	2025-06-17 13:15:36.016556
854	L'Angolo del Grillo	380 498 9714	\N	https://www.facebook.com/angolodelgrilloroma/	Via del Casale di S. Basilio, 27,00156 Roma RM	\N	\N	Ristorante italiano;Pizzeria	136	2025-06-17 13:15:36.016556
855	La Ciociara di Alessia e Davide	380 268 1933	\N	\N	Via Enzo Benedetto, 45,00173 Roma RM	\N	\N	Ristorante	8	2025-06-17 13:15:36.016556
856	Il Giardino delle Arti - Borgo Talenti	380 198 9022	\N	\N	via Aldo Palazzeschi, 21/41°56'54.6"N 12°33'05.3"E,00137 Roma RM	\N	\N	Ristorante	108	2025-06-17 13:15:36.016556
857	La Bocca di Roma | Ristorante di Pesce con Crudi	380 147 0700	\N	http://www.laboccadiroma.it/	Via Federico Cesi, 68,00193 Roma RM	\N	\N	Ristorante	175	2025-06-17 13:15:36.016556
858	Voia food, wine & Cocktail bar	380 142 8657	\N	https://voia.it/	Via Nomentana, 926,00137 Roma RM	https://www.instagram.com/voia_roma	https://www.facebook.com/VoiaRoma	Ristorante	1386	2025-06-17 13:15:36.016556
859	Lone food srl	380 139 8228	itisushiristorante@gmail.com	https://www.itisushi.com/	Via Monte Bianco, 120,00141 Roma RM	https://www.instagram.com/ristorante_iti_sushi	https://www.facebook.com/pages	Ristorante	\N	2025-06-17 13:15:36.016556
860	Umi Sushi Roma	379 275 8888	ristoranteumi2023@gmail.com	http://umisushiroma.it/	Via degli Opimiani, 49A,00174 Roma RM	\N	\N	Ristorante giapponese	345	2025-06-17 13:15:36.016556
861	fengweiguan ristorante 锋味馆	379 240 8888	\N	\N	Città metropolitana di Roma Capitale, Roma,Via Lucio Papirio,邮政编码: 00174	\N	\N	Ristorante asiatico	52	2025-06-17 13:15:36.016556
862	好好吃中餐馆Haohaochi ristorante cinese	377 848 4294	\N	https://www.instagram.com/rmhaohaochi?igsh=MTdhODV4emRzbWJpNA==	Viale S. Giovanni Bosco, 114,00175 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/rmhaohaochi,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante cinese	113	2025-06-17 13:15:36.016556
863	Sacco Segreto	377 837 4525	\N	http://www.facebook.it/saccosegreto	Via Santa Maria Ausiliatrice, 45,00181 Roma RM	\N	\N	Ristorante;Ristorante cinese	495	2025-06-17 13:15:36.016556
864	La Capitale Cinese Roma	377 833 1272	\N	\N	Largo Appio Claudio, 364,00174 Roma RM	\N	\N	Ristorante cinese	77	2025-06-17 13:15:36.016556
939	La Cucina Di Serena	347 742 7734	\N	https://social.quandoo.com/en/groups/la-cucina-di-serena-105404	Via Carlo Fadda, 100,00173 Roma RM	\N	\N	Ristorante	126	2025-06-17 13:15:36.016556
865	Lone Food	377 832 8579	itisushiristorante@gmail.com	http://www.itisushi.com/	Via Monte Bianco, 120,00141 Roma RM	https://www.instagram.com/ristorante_iti_sushi	https://www.facebook.com/pages	Ristorante cinese;Ristorante Hot Pot;Ristorante giapponese;Ristorante di pesce;Ristorante di sushi	1041	2025-06-17 13:15:36.016556
866	Samurai Ramen	377 826 6352	\N	\N	Via Flavio Stilicone, 84,00175 Roma RM	\N	\N	Ristorante ramen	103	2025-06-17 13:15:36.016556
867	Bobo Food Ristorante cinese	377 388 8666	\N	\N	Via dei Colli Albani, 23,00179 Roma RM	\N	\N	Ristorante cinese;Cibo da asporto cinese;Ristorante cinese con consegna a domicilio;Ristorante	41	2025-06-17 13:15:36.016556
868	Pizzeria Il Ternano	377 192 6760	\N	http://www.pizzeriailternano.it/?utm_source=google&utm_medium=organic&utm_campaign=google%20places	Via di Valle Melaina, 137,00139 Roma RM	\N	\N	Ristorante;Pizzeria	191	2025-06-17 13:15:36.016556
869	La Furcina Restaurant	376 238 5092	\N	https://www.instagram.com/lafurcina_restaurant/	Via Frascati, 36/38,00178 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/lafurcina_restaurant,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante	46	2025-06-17 13:15:36.016556
870	Gusto Mediterraneo	376 227 3546	\N	\N	Viale Anicio Gallo, 49,00174 Roma RM	\N	\N	Ristorante di pesce	10	2025-06-17 13:15:36.016556
871	吉阿婆麻辣烫罗马 Hijoopo Hot pop	375 901 9778	\N	\N	Viale dei Consoli, 122,00175 Roma RM	\N	\N	Ristorante	27	2025-06-17 13:15:36.016556
872	Pagnotta	375 814 7577	\N	https://www.facebook.com/profile.php?id=100093701757353	Via Ferdinando Martini, 3,00137 Roma RM	\N	\N	Ristorante italiano	7	2025-06-17 13:15:36.016556
873	Anna - Osteria e brace	375 803 8717	info@annaosteriaebrace.it	https://annaosteriaebrace.it/	Via Pio Molajoni, 73,00159 Roma RM	https://www.instagram.com/anna_osteriaebrace	https://www.facebook.com/Annaosteriaebrace	Ristorante	248	2025-06-17 13:15:36.016556
874	Osteria Flaminio	375 788 4994	info@osteria-flaminio.it	https://www.osteria-flaminio.it/	Via Flaminia, 297,00196 Roma RM	https://www.instagram.com/osteriaflaminio	https://www.facebook.com/osteriaflaminio,https://www.facebook.com/policies	Ristorante	653	2025-06-17 13:15:36.016556
875	Byblos Restaurant Roma	375 745 4760	fedisrour5@gmail.com,info@localweb.it	http://byblosrestaurantroma.it/	Via Eurialo, 1e,00181 Roma RM	\N	\N	Ristorante libanese	357	2025-06-17 13:15:36.016556
876	Despacho de Comidas	375 709 3369	\N	http://www.foodjungle.it/	Via Valsassina, 85,00141 Roma RM	https://www.instagram.com/foodjungle_cookinglab	https://www.facebook.com/foodjungle.cookinglab	Ristorante Tex-Mex	75	2025-06-17 13:15:36.016556
877	MADO Ristorante	375 678 3138	madoristorante@gmail.com	https://www.madoristorante.it/	Via Luigi Vittorio Bertarelli, 101,00159 Roma RM	https://www.instagram.com/mado.ristorante	https://www.facebook.com/RistoranteMADO	Ristorante italiano	213	2025-06-17 13:15:36.016556
878	I Goliardi Roma	375 614 6292	\N	\N	Via Sardegna, 28,00187 Roma RM	\N	\N	Ristorante	461	2025-06-17 13:15:36.016556
879	Osteria del Viandante	375 611 6101	\N	https://www.laprimaeventiecatering.it/servizi/cat-48-osteria-del-viandante	Via Filippo Meda, 51,00157 Roma RM	https://www.instagram.com/p/CV7wVdMl36S	https://www.facebook.com/La-Prima-Eventi-e-Catering-380362592751089	Ristorante	174	2025-06-17 13:15:36.016556
880	Osteria Grandma	375 611 5695	info@grandmaroma.it	http://www.grandmaroma.it/	Via dei Corneli, 25,00175 Roma RM	https://www.instagram.com/osteriagrandma	https://www.facebook.com/grandmaroma	Ristorante;Enoteca	873	2025-06-17 13:15:36.016556
881	Morbido	375 584 7399	info@morbidoburger.it	http://morbidoburger.it/	Via Sestio Calvino, 162,00174 Roma RM	https://www.instagram.com/morbidoburger	https://www.facebook.com/morbidoburger	Ristorante;Birreria;Locale specializzato in cocktail;Hamburger;Pub;Steakhouse	1931	2025-06-17 13:15:36.016556
882	Oinos Wine Bistrot	375 528 1363	oinos2024@gmail.com,info@studiograffiti.eu	https://www.oinosroma.it/	Via Val di Sangro, 166,00141 Roma RM	https://www.instagram.com/oinosroma,https://www.instagram.com/519522125107875	https://www.facebook.com/oinosroma,https://www.facebook.com/privacy/explanation	Ristorante	6	2025-06-17 13:15:36.016556
883	Brado	375 514 0851	info@bradoroma.it	http://bradoroma.it/	Viale Amelia, 42,00181 Roma RM	https://www.instagram.com/brado_roma	https://www.facebook.com/bradoroma	Ristorante;Specialità carne alla griglia;Ristopub;Ristorante di cucina mediterranea;Ristorante per aperitivi	1231	2025-06-17 13:15:36.016556
884	Chez Hela - ristorante tunisino	371 619 6708	\N	\N	Viale della Bella Villa, 55c,00172 Roma RM	\N	\N	Ristorante	28	2025-06-17 13:15:36.016556
885	Ristofish Pallotta	371 548 3310	\N	\N	Viale Palmiro Togliatti, 1642,00155 Roma RM	\N	\N	Ristorante di pesce	27	2025-06-17 13:15:36.016556
886	La locanda del fornaio	371 114 4891	\N	https://lalocandadelfornaio.eatbu.com/?lang=it	Via Collatina Vecchia, 63,00155 Roma RM	\N	\N	Ristorante	388	2025-06-17 13:15:36.016556
887	Mesticanza Osteriacontemporanea	370 341 7582	\N	https://mesticanza.com/	Via Nomentana Nuova, 69,00141 Roma RM	\N	\N	Ristorante	25	2025-06-17 13:15:36.016556
888	Pizzeria Peperino	370 160 3921	\N	\N	Via Cipriano Facchinetti, 54,00159 Roma RM	\N	\N	Pizzeria;Ristorante italiano;Pizza da asporto	271	2025-06-17 13:15:36.016556
889	Shiso Restaurant	366 991 2190	\N	http://www.shisorestaurant.it/	Via Fabrizio Luscino, 70,00174 Roma RM	\N	\N	Ristorante fusion asiatico;Ristorante giapponese;Ristorante di sushi;Sushi takeaway	378	2025-06-17 13:15:36.016556
890	La Fraschetta di Barbablù	366 545 7527	\N	https://social.quandoo.com/en/groups/La%20Fraschetta%20di%20Barbabl%C3%B9	Via Montebello, 27,00185 Roma RM	\N	https://www.facebook.com/Barbabl	Ristorante romano	1565	2025-06-17 13:15:36.016556
891	RomAntica	357 398 7119	ristorante.romantica@gmail.com,info@romanticaristorante.it	https://romanticaristorante.it/	Via Emanuele Filiberto, 52,00185 Roma RM	https://www.instagram.com/romantica_ristoranteroma,https://www.instagram.com/ristoranteromanticaroma	https://www.facebook.com/ristoranteromanticaroma	Ristorante;Caffetteria	1812	2025-06-17 13:15:36.016556
892	D'oro kebab	353 394 9807	\N	\N	Via Val Maira, 87,00141 Roma RM	\N	\N	Ristorante indiano	1	2025-06-17 13:15:36.016556
893	L'Osteria degli Avvocati	351 988 5897	losteriadegliavvocati@gmail.com	https://losteriadegliavvocati.it/	Via Trionfale, 92/94,00135 Roma RM	\N	\N	Ristorante;Diner	294	2025-06-17 13:15:36.016556
894	Vaca Loca	351 971 1382	\N	https://www.ristorantevacaloca.it/	V. di Settebagni, 724,00138 Roma RM	\N	\N	Ristorante;Diner;Lunch restaurant;Steakhouse	1576	2025-06-17 13:15:36.016556
895	Frugale Roma Food Garden	351 968 6496	frugaleroma@gmail.com	http://www.frugaleroma.com/	Via Adolfo Marco Boroli, 23,00156 Roma RM	\N	\N	Ristorante;Vivaio	1079	2025-06-17 13:15:36.016556
896	La Nuova Piazzetta	351 940 4029	\N	https://lanuovapiazzetta.shop/	Vicolo del Buon Consiglio, 23/a,00184 Roma RM	\N	\N	Ristorante italiano	36966	2025-06-17 13:15:36.016556
897	Clandestina Osteria	351 926 9513	\N	\N	Via dei Durantini, 288,00157 Roma RM	\N	\N	Ristorante italiano	155	2025-06-17 13:15:36.016556
898	Osteria NinnaRè	351 829 1647	\N	\N	V. di Settebagni, 310,00139 La Cinquina - Bufalotta RM	\N	\N	Ristorante	8	2025-06-17 13:15:36.016556
899	Enoteca Vanesio VinOsteria	351 817 3218	enotecavanesio@icloud.com	http://www.vanesiovinosteria.it/	Via di Casal dei Pazzi, 71/a,00156 Roma RM	\N	\N	Ristorante;Bar e grill	91	2025-06-17 13:15:36.016556
937	Mangiadischi - La Moderna Trattoria	348 008 1620	\N	https://www.facebook.com/mangiadischilamodernatrattoria/	Via Val di Sangro, 35,00141 Roma RM	\N	\N	Ristorante	589	2025-06-17 13:15:36.016556
900	Al Pinserino - Pinsa Romana	351 810 7073	massimoalpinserino@gmail.com	https://alpinserinoroma.it/	Via delle Isole Curzolane, 2b,00139 Roma RM	https://www.instagram.com/al_pinserino	\N	Ristorante;Pizzeria	242	2025-06-17 13:15:36.016556
901	Schietto cucina alla mano	351 760 0079	schietto.cucinaallamano@gmail.com	http://schiettocucinaallamano.it/	Via Vercelli, 6,00182 Roma RM	https://www.instagram.com/schietto_cucinallamano	https://www.facebook.com/schiettocucinallamano	Ristorante	589	2025-06-17 13:15:36.016556
902	Taste of Lahore	351 755 7419	\N	\N	Via dell'Aquila Reale, 8,00169 Roma RM	\N	\N	Ristorante di döner kebab	3	2025-06-17 13:15:36.016556
903	Mosy - Grill House & Cocktail Temple	351 753 3121	\N	https://instagram.com/mosyroma?utm_medium=copy_link	Via Nomentana, 420,00141 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/mosyroma,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristopub;Birreria all'aperto;Birreria;Specialità carne alla griglia;Locale specializzato in cocktail;Hamburger;Ristorante messicano;Pub;Ristorante;Ristorante per aperitivi	408	2025-06-17 13:15:36.016556
904	EPizza la casa dei supplì	351 708 4776	\N	\N	Via Mozart, 15,00159 Roma RM	\N	\N	Pizzeria a domicilio;Pizzeria;Pizza da asporto;Ristorante vegano	70	2025-06-17 13:15:36.016556
905	Platano Cafè	351 704 7757	\N	\N	Via Giacomo Antonio Cortuso, 36,00156 Roma RM	\N	\N	Ristorante;Bar	90	2025-06-17 13:15:36.016556
906	Gelateria del Fico	351 703 0490	info@gelateriadelfico.it	http://www.gelateriadelfico.it/	Via Flavio Stilicone, 156,00175 Roma RM	https://www.instagram.com/gelateriadelfico	https://www.facebook.com/gelateriadelfico	Gelateria;Caffetteria;Bar caffè;Pasticceria;Ristorante per aperitivi	353	2025-06-17 13:15:36.016556
907	Parco Labia VIC	351 699 9236	\N	https://www.facebook.com/parcolabiaroma	Largo Fausta Labia,00138 Roma RM	\N	\N	Ristorante;Centro culturale;Riserva naturale;Area picnic;Parco	301	2025-06-17 13:15:36.016556
908	Addore - Ojetti	351 694 0321	info@addorepizzeria.com	http://www.addorepizzeria.it/	Via Ugo Ojetti, 482,00137 Roma RM	\N	\N	Pizzeria;Ristorante napoletano;Ristorante	196	2025-06-17 13:15:36.016556
909	Óikos Trattoria Moderna	351 647 7266	\N	https://www.instagram.com/Oikosroma	Via Flaminia Nuova, 230/232,00191 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/Oikosroma,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante italiano	151	2025-06-17 13:15:36.016556
910	Numero Uno Focacce & Kebab	351 647 5402	\N	\N	Via Casale Redicicoli, 63,00139 Roma RM	\N	\N	Ristorante;Negozio di kebab	142	2025-06-17 13:15:36.016556
911	Civico 103 - Pizza Romana in Teglia	351 636 4088	\N	https://www.civico103.it/	Via Flavio Stilicone, 103,00175 Roma RM	\N	\N	Pizzeria a domicilio;Pizzeria;Pizza da asporto;Ristorante per aperitivi	45	2025-06-17 13:15:36.016556
912	Amorì Cucina & Vineria	351 589 3207	\N	https://amori.superbexperience.com/	Via Calcinaia, 37,00139 Roma RM	\N	\N	Ristorante	169	2025-06-17 13:15:36.016556
913	Panozzo King (Panuozzi-Hamburger-Fritti)	351 574 1026	panuozzoking@gmail.com	https://www.leggimenu.it/menu/panuozzoking	Via Silicella, 14/interno 28f,00169 Roma RM	\N	\N	Ristorante da asporto;Birreria;Fast food;Hamburger;Ristorante italiano;Paninoteca	77	2025-06-17 13:15:36.016556
914	Bella Bao	351 568 2854	\N	\N	Via Livio Salinatore, 5,00175 Roma RM	\N	\N	Ristorante cinese	84	2025-06-17 13:15:36.016556
915	Appio Claudio Chef	351 539 3283	\N	\N	Viale Appio Claudio, 115,00178 Roma RM	\N	\N	Ristorante	49	2025-06-17 13:15:36.016556
916	Rab	351 530 5249	\N	http://www.rabcinecitta.it/	Viale Tito Labieno, 17/19,00174 Roma RM	https://www.instagram.com/rabcinecitta	https://www.facebook.com/Rabcinecitta	Ristorante;Birreria;Bistrò;Locale specializzato in cocktail;Pub;Ristorante di cibi crudi	638	2025-06-17 13:15:36.016556
917	Bao e Co Ravioleria	351 530 0170	\N	\N	Via dei Fontej, 10,00174 Roma RM	\N	\N	Ristorante cinese;Specialità dim sum;Specialità ravioli cinesi	433	2025-06-17 13:15:36.016556
918	Ciamarras	351 529 3321	\N	\N	Viale Antonio Ciamarra, 57,00173 Roma RM	\N	\N	Ristorante;Bar	791	2025-06-17 13:15:36.016556
919	Sushi Daily	351 510 5101	\N	http://www.sushidaily.it/?utm_source=google&utm_medium=local&utm_content=ITutm_term=IT0112	Via di Sant'Alessandro, 380,00131 Roma RM	https://www.instagram.com/sushidailyitalia	https://www.facebook.com/SushiDailyItaly	Sushi takeaway;Ristorante giapponese;Chiosco;Ristorante di sushi	4	2025-06-17 13:15:36.016556
920	Taberna all'Acquedotto - Ristorante	351 506 2782	\N	\N	Via Frascati, 50,00178 Roma RM	\N	\N	Ristorante	269	2025-06-17 13:15:36.016556
921	Bamboo Ristorante Piscina estiva	351 488 2121	\N	\N	Via Armando Luciani, 57,00169 Roma RM	\N	\N	Ristorante;Piscina all'aperto;Pizzeria	4	2025-06-17 13:15:36.016556
922	Godo Pizza & Cucina	351 444 4041	\N	\N	Via Antonio Castellari, 74,00156 Roma RM	\N	\N	Ristorante italiano	42	2025-06-17 13:15:36.016556
923	Amnesia	351 433 1114	\N	\N	Via di Porta Furba, 83,00181 Roma RM	\N	\N	Ristorante;Bar caffè;Pizzeria	32	2025-06-17 13:15:36.016556
924	Tram Depot Talenti	351 408 1529	\N	\N	Via Corrado Alvaro, 37,00137 Roma RM	\N	\N	Caffetteria;Locale specializzato in cocktail;Ristorante per aperitivi	279	2025-06-17 13:15:36.016556
925	aIQu Roma	351 377 3141	\N	https://iq-roma.eatbu.com/?lang=it	V. di Settebagni, 718,00138 Roma RM	\N	\N	Ristorante fusion asiatico	75	2025-06-17 13:15:36.016556
926	Ristorante Tesoro	351 364 8288	\N	\N	Via Casilina, 713,00177 Roma RM	\N	\N	Ristorante asiatico	66	2025-06-17 13:15:36.016556
927	Tata Tandoori	351 341 7174	\N	http://www.ricetteindiane.it/	Via Monte Giberto, 157-159,00138 Roma RM	\N	https://www.facebook.com/Cucina-indiana-a-casa-vostra-291259504232482	Ristorante da asporto;Servizio di catering	14	2025-06-17 13:15:36.016556
928	GROTTE Bistrot Rurale	351 312 7010	utente@dominio.com,terlizziriccardo.perc@gmail.com	http://www.grottebistrotrurale.it/	Centro sportivo salone,Via di Salone, 290,00131 Roma RM	https://www.instagram.com/grotte_bistrotrurale	https://www.facebook.com/2008,https://www.facebook.com/legrottedisalone	Ristorante	678	2025-06-17 13:15:36.016556
929	OSTERIA AMICI DIVINI	351 009 6587	\N	\N	Via dei Levii, 20/22,00174 Roma RM	\N	\N	Ristorante	178	2025-06-17 13:15:36.016556
930	RISTORANTE & PIZZERIA NAPOLETANA RIONE 24	350 928 6226	\N	https://social.quandoo.com/en/groups/rione24-via-taranto-105137	Via Taranto, 42,00182 Roma RM	https://www.instagram.com/rione24_	\N	Ristorante napoletano	41	2025-06-17 13:15:36.016556
931	Game of Burger	350 503 3873	\N	https://gameofburger.order.app.hd.digital/menus	Via Camerata Picena, 321,00138 Roma RM	\N	\N	Hamburger;Ristorante americano	49	2025-06-17 13:15:36.016556
932	EKISUSHI	349 707 0376	\N	\N	P.za Riccardo Balsamo Crivelli, 13,00159 Roma RM	\N	\N	Ristorante giapponese	402	2025-06-17 13:15:36.016556
933	Francesca's Home Restaurant	349 556 5543	support@eatwith.com,your_email@example.com,privacy@eatwith.com	https://eat.lc/s/62cb04e	Via Carlo Dapporto,00139 Roma RM	https://www.instagram.com/Eatwith	https://www.facebook.com/Eatwith	Ristorante italiano	4	2025-06-17 13:15:36.016556
934	Hosteria i Faavolosi	349 156 6151	lobrizio.re@gmail.com	https://hosteriaifaavolosi.com/	P.le Jonio, 36,00141 Roma RM	https://www.instagram.com/hifaavolosi	\N	Ristorante	203	2025-06-17 13:15:36.016556
935	Eufrosino Osteria	348 588 3932	\N	\N	Via di Tor Pignattara, 188,00177 Roma RM	\N	\N	Ristorante italiano	522	2025-06-17 13:15:36.016556
936	Alif Ristorante e Pizzeria	348 459 8147	\N	\N	Via Pio Molajoni, 56,00159 Roma RM	\N	\N	Ristorante indiano	19	2025-06-17 13:15:36.016556
940	Osteria Fraschetteria "dallo CHEF"	347 578 0093	\N	https://www.facebook.com/licoccetti/	Viale Palmiro Togliatti, 1627,00155 Roma RM	\N	\N	Ristorante romano	652	2025-06-17 13:15:36.016556
941	Gli Spietati – Street Food a Casal de' Pazzi	347 486 1726	\N	\N	Via Locke,00155 Roma RM	\N	\N	Fast food;Ristorante italiano;Paninoteca;Ristorante per aperitivi	1	2025-06-17 13:15:36.016556
942	Idillio-23	347 185 5708	\N	https://www.cucinaoperaia.com/	Via Augusto Dulceri, 29,00176 Roma RM	\N	\N	Ristorante;Ristorante italiano;Enoteca	375	2025-06-17 13:15:36.016556
943	Osteria Benetti	346 324 7843	\N	\N	Via Muzio Scevola, 37,00181 Roma RM	\N	\N	Ristorante italiano	55	2025-06-17 13:15:36.016556
944	Mayflower	346 222 5912	\N	\N	Via Monte Cervialto, 23,00139 Roma RM	\N	\N	Gastronomia;Bar;Caffè;Ristorante per aperitivi	25	2025-06-17 13:15:36.016556
945	Arepizzas	345 917 4413	\N	http://arepizzas.wixsite.com/arepizzas/chisiamo	Via dei Quinzi, 13,00175 Roma RM	\N	\N	Ristorante colombiano;Fast food	223	2025-06-17 13:15:36.016556
946	Sfilo - Cucina & Aperitivo	345 237 0186	\N	https://www.sfilo-roma.it/	Via Zaccanopoli, 7,00173 Roma RM	\N	\N	Ristorante	56	2025-06-17 13:15:36.016556
947	Grambangla Indian Restaurant	345 231 6943	\N	https://qrmenu.restaurant/risto.asp?i=663&p=AZT6MRXIB9	Piazza dei Consoli, 63,00175 Roma RM	\N	https://www.facebook.com/Grambangla-Indian-Restaurant-110248134658670	Ristorante indiano	89	2025-06-17 13:15:36.016556
948	50 sfumature di mare bufalotta	344 685 9300	\N	\N	Via della Bufalotta, 891,00131 Roma RM	\N	\N	Ristorante	151	2025-06-17 13:15:36.016556
949	Izakaya	344 677 6309	\N	\N	Viale Gino Cervi, 14,00139 Roma RM	\N	\N	Ristorante;Ristorante cinese;Ristorante giapponese;Ristorante di sushi	290	2025-06-17 13:15:36.016556
950	IzQkQuQ	344 677 6309	\N	\N	Città metropolitana di Roma Capitale, Roma,Viale Gino Cervi,邮政编码: 00139	\N	\N	Ristorante	\N	2025-06-17 13:15:36.016556
951	Fish empire 2.0	344 586 5064	\N	\N	Via Carlo Ludovico Bragaglia, 88,00139 Roma RM	\N	\N	Ristorante	41	2025-06-17 13:15:36.016556
952	Steel Steakhouse & Cucina Romana Talenti Nomentana	344 055 6783	steelbistrot@gmail.com	https://www.steelristorante.it/	Via Gaspara Stampa, 55,00137 Roma RM	https://www.instagram.com/steel_talenti_roma,https://www.instagram.com/wix	https://www.facebook.com/wix	Ristorante;Steakhouse	332	2025-06-17 13:15:36.016556
953	"DOC" EnoBistrot - Cruderia & Cucina	342 746 4435	doccruderiabistrot@gmail.com	https://docenobistrot.it/	Via Giuseppe Giulietti, 5,00154 Roma RM	https://www.instagram.com/doccruderia.official	https://www.facebook.com/people	Ristorante;Bar;Bistrò;Enoteca	1015	2025-06-17 13:15:36.016556
954	Le delizie del forno 19.50 Fidene	342 656 6270	\N	\N	Via Don Giustino Maria Russolillo, 26,00138 Roma RM	\N	\N	Ristorante;Bar;Pizzeria;Fornaio	4	2025-06-17 13:15:36.016556
955	EGO Ristorante - Roma	342 547 0485	info@egorestaurant.it	https://www.egorestaurant.it/	Via Etruria, 35,00183 Roma RM	https://www.instagram.com/ego_ristorante	https://www.facebook.com/ego.ristorante	Ristorante	57	2025-06-17 13:15:36.016556
956	Casale Appio Locanda	340 908 9208	locanda@casaleappio.it	http://casaleappio.it/	Via Vallericcia, snc,00178 Roma RM	https://www.instagram.com/casaleappiolocanda	https://it-it.facebook.com/casaleappio	Ristorante	340	2025-06-17 13:15:36.016556
957	Al Pachino Roma - 100% Vegan Food	340 407 7312	info@ledeliziedialpachino.it	http://www.ledeliziedialpachino.it/	Via della Bufalotta, 124,00137 Roma RM	\N	\N	Ristorante vegano	383	2025-06-17 13:15:36.016556
958	Asetta	340 280 1415	\N	\N	Viale Jonio, 244,00139 Roma RM	\N	\N	Ristorante	\N	2025-06-17 13:15:36.016556
959	Ristorante Palmieri	340 264 8946	mario.rossi@gmail.com,info@ristorantepalmieri.it,palmieriinfo@ristorantepalmieri.it	http://ristorantepalmieri.it/	Via di Grotta Perfetta, 555/A,00142 Roma RM	https://www.instagram.com/ristorantepalmieri	https://www.facebook.com/RistorantePalmieri,https://www.facebook.com/privacy/explanation	Ristorante	733	2025-06-17 13:15:36.016556
960	Romano - Vino&Cucina	340 215 4732	info@bottegaromano.it,info@romanovinoecucina.it	https://romanovinoecucina.it/	Via Taranto, 8/10/12,00182 Roma RM	https://www.instagram.com/romanovinoecucina,https://www.instagram.com/bottega_romano,https://www.instagram.com/bottegaromano	https://www.facebook.com/romanovinoecucina,https://www.facebook.com/bottegaromano,https://www.facebook.com/ads	Ristorante romano	221	2025-06-17 13:15:36.016556
961	Fast And Food	340 191 5537	\N	\N	Via Zoe Fontana, 220/Edificio B5,00131 Roma RM	\N	\N	Ristorante	\N	2025-06-17 13:15:36.016556
962	Panineria Gastronomia	339 879 7919	\N	\N	Viale Marco Fulvio Nobiliore, 80,00175 Roma RM	\N	\N	Ristorante;Gastronomia	2	2025-06-17 13:15:36.016556
963	MIKAKU	339 794 0867	mikakuromashop@gmail.com	https://www.mikakuromashop.com/	Viale Furio Camillo, 22/28,00181 Roma RM	https://www.instagram.com/mikaku_kk	\N	Ristorante	635	2025-06-17 13:15:36.016556
964	La Fraschetta Tuscolana	339 677 8756	\N	https://www.facebook.com/www.lafraschettatuscolana.it	Via Caio Manilio, 6,00174 Roma RM	\N	\N	Ristorante;Ristorante italiano	1072	2025-06-17 13:15:36.016556
965	Il Miglior Cibo Della Cina	339 639 7788	\N	\N	Via dei Lentuli, 12 B,00175 Roma RM	\N	\N	Ristorante cinese	12	2025-06-17 13:15:36.016556
966	Che Te Ne Sà	339 639 1874	\N	https://chetenesa.eatbu.com/	Via Gargano, 28,00141 Roma RM	\N	\N	Ristorante	45	2025-06-17 13:15:36.016556
967	La Briciola di Altobelli - Pane, Pizza & Dolci	339 576 7367	\N	\N	Via Mugello, 38,00141 Roma RM	\N	\N	Ristorante	4	2025-06-17 13:15:36.016556
968	Trattoria Toscana Roma	339 506 9858	\N	https://www.instagram.com/trattoriatoscanaroma/	Via Gasperina, 166,00173 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/trattoriatoscanaroma,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante	528	2025-06-17 13:15:36.016556
969	The White	339 380 3414	\N	\N	Via di Centocelle, 246,00175 Roma RM	\N	\N	Ristorante	12	2025-06-17 13:15:36.016556
970	New Devil'S Kiss	339 349 3611	\N	https://www.facebook.com/newdevilskiss/	Via di S. Romano, 51,00158 Roma RM	\N	\N	Ristopub;Pay TV;Hamburger;Ristorante;Paninoteca	478	2025-06-17 13:15:36.016556
971	Hostaria Romana Enrico	339 327 9233	\N	\N	Via dei Cluniacensi, 48,00100 Roma RM	\N	\N	Ristorante italiano	1199	2025-06-17 13:15:36.016556
972	Polpetta Roger | Ghost Kitchen Roma	339 250 6213	\N	\N	Via dell'Acqua Marcia, 31,00158 Roma RM	\N	\N	Ristorante italiano;Ristorante vegano	7	2025-06-17 13:15:36.016556
973	Armando e il Conte Hostaria dal 1738	338 467 3291	\N	http://armandoeilconte.it/	Via dei Cessati Spiriti, 22,00179 Roma RM	\N	\N	Ristorante;Ristorante italiano	616	2025-06-17 13:15:36.016556
974	Riverside - Food Sounds Good	338 362 5343	\N	http://www.riverside-rome.com/	Viale Gottardo, 12,00141 Roma RM	\N	\N	Ristorante;Locale specializzato in cocktail;Musica dal vivo	668	2025-06-17 13:15:36.016556
975	IQ SUSHI	338 236 6008	iqsushi888@gmail.com,reservations@example.com,office@example.com	https://iqsushi.it/	Via Tiburtina, 812,00159 Roma RM	https://www.instagram.com/iqsushiroma,https://www.instagram.com/qodeinteractive	https://www.facebook.com/people,https://www.facebook.com/QodeInteractive	Ristorante	202	2025-06-17 13:15:36.016556
976	Pescheria Marcello	338 227 9229	\N	https://www.facebook.com/pages/Pescheria-Da-Marcello-Via-Tuscolana/306663029429670	Via Tuscolana, 1162,00174 Roma RM	\N	\N	Pescheria;Ristorante di pesce	346	2025-06-17 13:15:36.016556
977	Il Borgo di Daniele Ristorante Pizzeria	335 783 5616	\N	http://www.ilborgodidaniele.com/	Via Tuscolana, 553,00181 Roma RM	\N	\N	Pizzeria;Ristorante	879	2025-06-17 13:15:36.016556
978	MENSANA Masseria Urbana	334 994 3965	mensanamasseriaurbana@gmail.com	https://www.mensanamasseria.it/	Via di Pietralata, 138b,00158 Roma RM	\N	\N	Ristorante di cucina mediterranea;Locale specializzato in cocktail;Musica dal vivo	524	2025-06-17 13:15:36.016556
979	Pizzami & Braciami	334 983 0646	\N	\N	Via Renato Simoni, 21,00157 Roma RM	\N	\N	Ristorante	195	2025-06-17 13:15:36.016556
980	Pizzeria Tavola Calda "Le Fantasie"	334 779 7957	info@mysite.com,pizzerialefantasie@gmail.com	https://pizzerialefantasie.wixsite.com/fantasie	Via Giacomo Zanella, 46,00137 Roma RM	https://www.instagram.com/wix	https://www.facebook.com/wix	Pizzeria;Ristorante	97	2025-06-17 13:15:36.016556
981	Caligola Osteria Sincera	334 682 3779	info@caligolaosteriasincera.it,caligolaosteriasincera@gmail.com	https://www.caligolaosteriasincera.it/	Via Leone IV, 123,00192 Roma RM	https://www.instagram.com/caligola.osteriasincera	\N	Ristorante	567	2025-06-17 13:15:36.016556
982	FA.SE Osteria Moderna	334 332 8962	supporto@faseristorante.it	https://www.faseristorante.it/	Viale Amelia, 13b,00181 Roma RM	\N	\N	Ristorante	77	2025-06-17 13:15:36.016556
983	Arcade and Food	334 323 2023	\N	http://www.arcadeandfood.it/	Via Nomentana, 1111,00137 Roma RM	https://www.instagram.com/arcadeandfood_hamburgeria	https://www.facebook.com/ArcadeAndFood	Ristorante;Birreria;Locale specializzato in cocktail;Parcheggio gratuito;Hamburger;Musica dal vivo;Parcheggio per motociclette;Steakhouse;Ristorante vegano;Sala giochi	3343	2025-06-17 13:15:36.016556
984	Giulia Antica Tradizione	334 319 6146	\N	https://www.giuliaanticatradizione.com/	Via Enea, 60/62,00181 Roma RM	\N	\N	Ristorante romano	92	2025-06-17 13:15:36.016556
985	Cotto e mangiato	334 243 8942	\N	https://cottoemangiato.plateform.app/	Via Donato Menichella, 122/124,00156 Roma RM	\N	\N	Ristorante;Ristorante da asporto;Negozio di pasta fresca	273	2025-06-17 13:15:36.016556
986	Enjoy Sushi	334 197 2585	\N	https://enjoy-sushi.eatbu.com/	Città metropolitana di Roma Capitale, Roma,Via Monte Giberto,邮政编码: 00138	\N	\N	Ristorante	407	2025-06-17 13:15:36.016556
987	MareSità Ristorante & Pescheria	334 144 6058	\N	\N	Via Enzo Benedetto, 47,00173 Roma RM	\N	\N	Ristorante di pesce	103	2025-06-17 13:15:36.016556
988	Semplice Bufalotta	333 801 4783	\N	\N	V. di Settebagni, 340,00139 Roma RM	\N	\N	Pizzeria;Ristorante	594	2025-06-17 13:15:36.016556
989	Semplice Bufalotta	333 801 4783	\N	\N	V. di Settebagni, 340,00139 Roma RM	\N	\N	Ristorante	3	2025-06-17 13:15:36.016556
990	Chicken Hut	333 608 6073	\N	http://www.chickenhuteurope.com/	Via Tuscolana, 465,00181 Roma RM	\N	\N	Specialità pollo;Fast food;Hamburger;Consegna di pasti a domicilio;Azienda avicola;Ristorante	243	2025-06-17 13:15:36.016556
991	Blu Marino	333 478 4786	info@ristoranteblumarino.it	http://ristoranteblumarino.it/	Via Terni, 29,00182 Roma RM	\N	\N	Ristorante di pesce	217	2025-06-17 13:15:36.016556
992	Comò Bistrot	333 439 5280	\N	https://www.facebook.com/comobistrot/	Viale Gottardo, 95/97,00141 Roma RM	\N	\N	Ristorante per aperitivi	927	2025-06-17 13:15:36.016556
993	N'antro Bistrot	333 390 0984	\N	https://www.nantrobistrot.it/	Largo Appio Claudio, 350,00174 Roma RM	\N	\N	Ristorante	60	2025-06-17 13:15:36.016556
994	TALENTI'S food & drink	333 345 3914	\N	\N	Via Ugo Ojetti, 450,00137 Roma RM	\N	\N	Ristorante;Locale specializzato in cocktail	19	2025-06-17 13:15:36.016556
995	Brace e Gusto	333 320 6215	info@bracegusto.it	http://www.bracegusto.it/	Vle Tirreno, 64,00141 Roma RM	https://www.instagram.com/bracegusto	https://www.facebook.com/bracegusto	Ristorante	466	2025-06-17 13:15:36.016556
996	Trattoria Guerra	333 298 6996	\N	https://www.facebook.com/Trattoria-Guerra-1538854733063248/	Via Eleonora d'Arborea, 5,00162 Roma RM	\N	\N	Ristorante	673	2025-06-17 13:15:36.016556
997	Giaró Gusto	333 294 1999	info@giarogusto.it	http://www.giarogusto.it/	Via Appia Nuova, 799,00178 Roma RM	\N	\N	Ristorante di pesce	218	2025-06-17 13:15:36.016556
998	Spiritoso - Il bistrot del quartiere	333 264 1382	info@spiritosobistrot.it	https://spiritosobistrot.it/	Via Giovanni Zanardini, 113,00156 Roma RM	https://www.instagram.com/spiritosobistrot	https://www.facebook.com/bancoecucina	Ristorante	220	2025-06-17 13:15:36.016556
999	Fish House	333 187 7641	fishhouse79818385@gmail.com,fishhouse7981@gmail.com	https://www.fishhouseroma.com/	Viale Antonio Ciamarra, 79-85,00173 Roma RM	https://www.instagram.com/fishhouse_roma	https://www.facebook.com/fisHHouseRoma	Ristorante;Pescheria;Grossista di pesce;Enoteca;Negozio di vini	380	2025-06-17 13:15:36.016556
1000	Bliss	333 153 4142	\N	\N	Largo Antonio Beltramelli, 24,00157 Roma RM	\N	\N	Locale specializzato in cocktail;Caffetteria;Ristorante di cibo locale	79	2025-06-17 13:15:36.016556
1001	Palla al centro ristorante	331 975 5615	\N	\N	V. di Settebagni, 340,00139 Roma RM	\N	\N	Ristorante italiano	3	2025-06-17 13:15:36.016556
1002	Ristorante Riccioli d'Oro	331 809 7135	cafert@example.com	https://www.ristorantericciolidoro.it/	Via Conca d'Oro, 38,00141 Roma RM	https://www.instagram.com/ristorantericciolidoro	https://www.facebook.com/p	Ristorante italiano	182	2025-06-17 13:15:36.016556
1003	Ristorante Brando	331 787 0644	\N	\N	Via della Bufalotta, 753,00138 Roma RM	\N	\N	Ristorante;Pizzeria	189	2025-06-17 13:15:36.016556
1004	Il Gatto E La Volpe Al 151	331 715 4343	\N	\N	Via Francesco D'Ovidio, 151,00137 Roma RM	\N	\N	Ristorante;Ristorante italiano	262	2025-06-17 13:15:36.016556
1005	Mi Mar Ristorante	331 458 0534	\N	https://www.instagram.com/mimar.ristorante/	Via di Pietralata, 189,00158 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/mimar.ristorante,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante di pesce	168	2025-06-17 13:15:36.016556
1006	Falpesca Pescheria e Ristopescheria	331 402 6182	\N	https://www.facebook.com/FalpescaSAS/	Via Virgilio Talli, snc,00139 Roma RM	\N	\N	Ristorante di pesce	490	2025-06-17 13:15:36.016556
1007	Fuhai 福海大酒店 ristorante cinese	331 385 9645	\N	\N	Via Carlo della Rocca, 65,00177 Roma RM	\N	\N	Ristorante cinese	101	2025-06-17 13:15:36.016556
1008	Zero	331 338 1712	lrfooditalia@gmail.com	https://www.leggimenu.it/menu/zero-bistrot	Piazza dei Re di Roma, 57/A,00183 Roma RM	https://www.instagram.com/zerorediroma	https://www.facebook.com/share	Pizzeria;Bar;Hamburger;Pizzeria a domicilio;Ristorante	897	2025-06-17 13:15:36.016556
1009	Trattoria Macelleria Picchiapò & Scottadito	329 854 9030	\N	\N	Viale Sacco e Vanzetti, 15,00155 Roma RM	\N	\N	Ristorante	441	2025-06-17 13:15:36.016556
1010	Club Nomentano	329 844 8480	clubnomentano@gmail.com,wellnessclubnomentano@gmail.com	http://www.clubnomentano.it/	Viale Rousseau, 124,00137 Roma RM	https://www.instagram.com/clubnomentano	https://www.facebook.com/clubnomentano,https://www.facebook.com/nomentano	Ristorante;Centro estetico;Sala fitness;Campo da calcetto;Club di paddle;Circolo sociale;Spa;Campo estivo;Piscine;Club di tennis	907	2025-06-17 13:15:36.016556
1011	Bisteccheria "Da Baffo" dal 1994 UNICA SEDE	329 626 1635	\N	\N	Via dei Fulvi, 8,00174 Roma RM	\N	\N	Specialità carne alla griglia;Ristorante italiano;Ristorante specializzato in piatti di carne;Ristorante;Ristorante romano	1934	2025-06-17 13:15:36.016556
1012	Salotto Stadlin	329 414 4555	info@stadlin.club	http://www.salottostadlin.net/	Largo Vercelli, 9,00182 Roma RM	https://www.instagram.com/wix,https://www.instagram.com/196883487377501	https://www.facebook.com/privacy/explanation.,https://www.facebook.com/privacy/explanation	Ristopub;Locale specializzato in cocktail;Organizzatore di feste;Ristorante per aperitivi	144	2025-06-17 13:15:36.016556
1013	Crudo - Italian Cuisine	329 326 0221	crudoitaliancuisine@gmail.com	https://sites.google.com/view/crudoitaliancuisine/men%C3%B9	Via Monte Massico, 106,00139 Roma RM	\N	\N	Ristorante	52	2025-06-17 13:15:36.016556
1014	Al Basha er Kebbabaro	329 323 4836	\N	https://www.facebook.com/JasmiAlsham/	Via Val di Cogne, 46/48,00141 Roma RM	\N	\N	Negozio di kebab;Ristorante per aperitivi	608	2025-06-17 13:15:36.016556
1015	Sushi Bim	329 234 0284	\N	\N	Via Val Maira, 87,00141 Roma RM	\N	\N	Ristorante	5	2025-06-17 13:15:36.016556
1016	Il Gaudio Ristorante Roma San Lorenzo	329 154 8556	info@ilgaudio.it	https://www.ilgaudio.it/	Via dei Volsci, 59,00185 Roma RM	https://www.instagram.com/ilgaudioristorante	https://www.facebook.com/ilgaudioristorante	Ristorante	348	2025-06-17 13:15:36.016556
1017	Oj Food, la Fraschetta	328 920 6625	info@ojfood.it	https://www.ojfood.it/	Viale Adriatico, 46,00141 Roma RM	https://www.instagram.com/ojfood_eccellenze	https://www.facebook.com/profile.php?id=100083292743636	Ristorante italiano	88	2025-06-17 13:15:36.016556
1018	Mangiando	328 884 3257	\N	\N	Via dei Prati Fiscali Vecchia, 43A,00141 Roma RM	\N	\N	Ristorante	8	2025-06-17 13:15:36.016556
1019	Nanà Ristorante Pizzeria	328 879 4233	info@nanaristorantepizzeria.it	http://www.nanaristorantepizzeria.it/	Via di Campo Romano, 78,00118 Roma RM	\N	https://www.facebook.com/Nanaristorante,https://www.facebook.com/evemediamarketing	Ristorante;Pizzeria	311	2025-06-17 13:15:36.016556
1020	Velia Bistrot ristorante	328 852 7119	\N	\N	Via Primo Acciaresi, 21,00157 Roma RM	\N	\N	Ristorante	145	2025-06-17 13:15:36.016556
1021	南小料 RISTORANTE PICCOLO NAN (MINAMI MAE)	328 550 5329	\N	https://www.instagram.com/piccolonanroma?igsh=enc4cmsxZTdyYzc0&utm_source=qr	Via Tuscolana, 968,00174 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/piccolonanroma,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante del Sichuan;Ristorante cinese	196	2025-06-17 13:15:36.016556
1022	La Terrazza	328 467 1888	\N	\N	P.le Jonio, 36,00141 Roma RM	\N	\N	Ristorante romano;Ristorante italiano	74	2025-06-17 13:15:36.016556
1023	Baianeira Brazilian Sushi	328 271 1049	baianeiraroma@gmail.com	https://www.baianeira.it/	Via Sestio Calvino, 28,00174 Roma RM	https://www.instagram.com/baianeiraroma	https://www.facebook.com/profile.php?id=61562308358486	Ristorante di sushi;Ristorante brasiliano;Locale specializzato in cocktail;Ristorante fusion	186	2025-06-17 13:15:36.016556
1024	Le Mura Bistrò	328 173 4382	\N	\N	Via Piegaro,00181 Roma RM	\N	\N	Ristorante;Bar;Bistrò;Pizzeria	87	2025-06-17 13:15:36.016556
1025	inGrano pasta fresca&food	328 022 4052	\N	\N	Via Fabrizio Luscino, 100,00174 Roma RM	\N	\N	Ristorante;Negozio di pasta fresca	65	2025-06-17 13:15:36.016556
1026	Cine Stars Cafè	327 939 0023	\N	\N	Via Licinio Stolone, 108,00175 Roma RM	\N	\N	Caffetteria;Birreria;Bistrò;Cioccolateria;Gastronomia;Paninoteca;Ristorante per aperitivi;Sala da tè	65	2025-06-17 13:15:36.016556
1027	Boishakhi Restaurant	327 907 0772	\N	\N	Via Giovanni Battista Scanaroli, 24,00156 Roma RM	\N	\N	Ristorante	8	2025-06-17 13:15:36.016556
1028	Settecinquanta	327 690 7876	info@settecinquanta.it	http://www.settecinquanta.it/	Via Adamello, 17/19,00141 Roma RM	https://www.instagram.com/settecinquantaenoteca	https://www.facebook.com/settecinquantaenoteca	Ristorante;Bistrò;Enoteca	180	2025-06-17 13:15:36.016556
1029	SMILZO	327 662 0013	\N	http://wwe.smilzoroma.it/	Via Valerio Publicola, 143,00174 Roma RM	\N	\N	Ristorante;Birreria all'aperto;Salumeria;Hamburger	534	2025-06-17 13:15:36.016556
1030	Garden Club Roma	327 639 8956	\N	https://www.facebook.com/gardenclubroma	Via delle Capannelle, 217,00178 Roma RM	\N	\N	Ristorante con discoteca;Ristorante con buffet;Spazio per eventi	61	2025-06-17 13:15:36.016556
1031	Rollo - Sushi Pokè Bar	327 579 5479	\N	\N	Viale Gottardo, 35,00141 Roma RM	\N	\N	Ristorante di sushi	16	2025-06-17 13:15:36.016556
1032	Carter Oblio	327 459 1652	info@carteroblio.com,prenotazioni@carteroblio.com	https://www.carteroblio.com/	Via Giuseppe Gioachino Belli, 21,00193 Roma RM	https://www.instagram.com/carteroblio	https://www.facebook.com/ristorantecarteroblio	Ristorante	461	2025-06-17 13:15:36.016556
1033	Primo Piano	327 396 5618	info@primo1piano.it	http://www.primo1piano.it/	Via Tiburno, 33,00159 Roma RM	https://www.instagram.com/primo1piano	https://www.facebook.com/primo1piano	Ristorante	159	2025-06-17 13:15:36.016556
1034	Osteria spartaco	327 296 8769	\N	\N	Piazza largo spartaco, 22/23,Piazza largi spartaco, 22/23,00174 Roma RM	\N	\N	Ristorante romano	91	2025-06-17 13:15:36.016556
1035	Spice of India	327 193 2356	\N	\N	Via di Tor Pignattara, 91,00177 Roma RM	\N	\N	Ristorante indiano	99	2025-06-17 13:15:36.016556
1036	Ristorante Tako Sushi	327 191 9799	info@sushitako.it	http://www.sushitako.it/	Via Luigi Capuana, 32,00137 Roma RM	https://www.instagram.com/takosushiroma	\N	Ristorante di sushi	1045	2025-06-17 13:15:36.016556
1037	Palmerïe Pokè Nuovo Salario	327 172 1559	\N	http://www.palmeriepoke.it/	Piazza dell'Ateneo Salesiano, 34,00139 Roma RM	https://www.instagram.com/palmeriepoke	https://www.facebook.com/palmeriepoke	Ristorante	161	2025-06-17 13:15:36.016556
1038	Titiz Kebab	327 126 3900	alititiz066@gmail.com,info@localweb.it	https://titizkebab.it/	Via Tuscolana, 1802,00173 Roma RM	\N	\N	Ristorante di döner kebab	11	2025-06-17 13:15:36.016556
1039	Uncommon Ramen&Dumplings	327 094 3956	\N	https://www.instagram.com/uncommon_dumpling.ramen?igsh=cG5meWc1OHg3ZjNz	Via Amulio, 37,00181 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/uncommon_dumpling.ramen,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante ramen	34	2025-06-17 13:15:36.016556
1040	La Fata Ignorante - Rooftop Restaurant & Bar	324 747 4306	\N	http://www.lafataignorante.it/	Via Firenze, 8,00184 Roma RM	\N	https://www.facebook.com/sharer.php?u=https%3A%2F%2Fwww.lafataignorante.it%2F	Ristorante italiano;Ristorante	953	2025-06-17 13:15:36.016556
1041	Osteria 22quattro	320 962 5929	info@osteria22quattro.it	https://www.osteria22quattro.it/	Via Vetulonia, 52,00183 Roma RM	\N	https://it-it.facebook.com/pages/Osteria-22quattro/299260773433171	Ristorante italiano	842	2025-06-17 13:15:36.016556
1042	Punto Zero	320 947 0715	ristorantepuntozero@gmail.com	https://ristorantepuntozero.it/	Via Gagliano del Capo, 113,00133 Roma RM	https://www.instagram.com/puntozero71	https://www.facebook.com/profile.php?id=100095283103694&#038;locale=pa_IN	Ristorante	108	2025-06-17 13:15:36.016556
1043	Habitué	320 652 1300	info@habitueroma.it	https://www.habitueroma.it/	Via dei Gordiani, 22,00177 Roma RM	https://www.instagram.com/habitueroma	https://www.facebook.com/habitueroma,https://www.facebook.com/policies	Ristorante;Birreria;Locale specializzato in cocktail;Pizzeria;Video karaoke	1316	2025-06-17 13:15:36.016556
1044	Borgo Monteleone - Bontà, buon umore e brace	320 617 6704	\N	https://borgo-monteleone-roma.eatbu.com/?fbclid=PAAaatikWv0hl_d6QBqD5VlUDcnK5F_fGbaYWFokQFKOLwfN8iIH5iNAMPOGs&lang=it	Via dei Cluniacensi, 50,00159 Roma RM	\N	\N	Ristorante;Specialità carne alla griglia;Ristorante specializzato in piatti di carne;Pizzeria;Pizza da asporto;Ristorante per aperitivi	168	2025-06-17 13:15:36.016556
1045	CHEF GIOVANNI PANTALEO	320 573 5707	\N	http://www.chefgiovannipantaleo.it/	Via delle Rondini, 74,00169 Roma RM	\N	\N	Ristorante italiano;Servizio di catering;Servizio di e-commerce;Organizzatore di eventi;Pasticceria;Fotografo;Wedding planner;Location per matrimoni	68	2025-06-17 13:15:36.016556
1157	Trattoria Guerra	333 298 6996	\N	https://www.facebook.com/Trattoria-Guerra-1538854733063248/	Via Eleonora d'Arborea, 5,00162 Roma RM	\N	\N	Ristorante	673	2025-06-17 13:15:36.016556
1046	Ristorante peruviano mi pancholon	320 347 9445	\N	\N	Via Filippo Fiorentini, 70,00159 Roma RM	\N	\N	Ristorante peruviano;Ristorante con buffet;Diner;Pizzeria;Pizza da asporto	27	2025-06-17 13:15:36.016556
1047	Vini Taglieri e Ripieni	320 280 3033	\N	\N	Via Tancredi Cartella, 42,00159 Roma RM	\N	\N	Ristorante	886	2025-06-17 13:15:36.016556
1048	El Huarique Marino	320 095 7685	\N	\N	Via Carlo della Rocca, 27a,00177 Roma RM	\N	\N	Ristorante	76	2025-06-17 13:15:36.016556
1049	Nerone Pesce	320 070 3093	\N	https://danerone.it/	Via Conca d'Oro, 180,00141 Roma RM	\N	\N	Ristorante di pesce	914	2025-06-17 13:15:36.016556
1050	Ristorante Al Circolo	320 054 2251	\N	\N	Via del Casale di S. Basilio, 92,00156 Roma RM	\N	\N	Ristorante	162	2025-06-17 13:15:36.016556
1051	Pastorie	393 955 8235	info@pastorie.it	http://www.pastorie.it/	Via Pesaro, 40,00176 Roma RM	https://www.instagram.com/ristorantepastorieroma	https://www.facebook.com/ristorantepastorieroma	Ristorante	224	2025-06-17 13:15:36.016556
1052	PAPÀ NON VOLE Osteria Romana	393 632 0145	info@papanonvole.it,alterego-srls@legalmail.it	https://papanonvole.it/	Via Tuscolana, 454,00179 Roma RM	https://www.instagram.com/papanonvole.ristopub,https://www.instagram.com/papanonvole.osteria	https://www.facebook.com/PapaNonVoleOsteriaRomana,https://www.facebook.com/106657808393861_681098844286183,https://www.facebook.com/106657808393861,https://www.facebook.com/sharer,https://www.facebook.com/106657808393861_675267511535983,https://www.facebook.com/106657808393861_674545848274816,https://www.facebook.com/106657808393861_638744618521606,https://www.facebook.com/106657808393861_591298533266215,https://www.facebook.com/106657808393861_591298326599569,https://www.facebook.com/106657808393861_591298089932926,https://www.facebook.com/106657808393861_591297806599621,https://www.facebook.com/106657808393861_591297649932970,https://www.facebook.com/106657808393861_591296779933057	Ristorante romano;Birreria;Ristopub;Hamburger;Pub;Ristorante;Paninoteca	381	2025-06-17 13:15:36.016556
1053	Stella kebab	393 165 8893	\N	https://www.instagram.com/stella.kebab/profilecard/?igsh=dGkxZXpzNHQxNDV5	Via dei Castani, 40,00172 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/stella.kebab,https://www.instagram.com/rsrc	\N	Ristorante	56	2025-06-17 13:15:36.016556
1054	Mo gardenie	392 954 9980	\N	\N	Via delle Campanule, 31,00171 Roma RM	\N	\N	Ristorante cinese	28	2025-06-17 13:15:36.016556
1055	Mozzichi pret-a-porter	392 472 0726	\N	http://mozzichipretaporter.com/	Via del Pigneto, 67,00176 Roma RM	https://www.instagram.com/mozzichipigneto	https://www.facebook.com/Mozzichi-Pr	Paninoteca;Ristopub;Ristorante	210	2025-06-17 13:15:36.016556
1056	Sole Luna Home Restaurant	392 215 1495	\N	\N	Via Prenestina, 451,00177 Roma RM	\N	\N	Ristorante	1	2025-06-17 13:15:36.016556
1057	Tavola Azzurra 3	392 201 7698	\N	\N	Via Aquilonia, 35,00177 Roma RM	\N	\N	Ristorante di pesce	729	2025-06-17 13:15:36.016556
1058	OSTERIA DEGLI STOLTI	392 197 5460	prenota.ods@gmail.com,info@osteriadeglistolti.com,prenota@osteriadeglistolti.com	http://www.osteriadeglistolti.it/	Via Natale Palli, 28,00177 Roma RM	https://www.instagram.com/osteriadeglistolti	https://www.facebook.com/osteriadeglistolti	Ristorante romano;Bar;Birreria;Locale specializzato in cocktail;Caffetteria;Pizzeria;Ristorante vegano;Enoteca	410	2025-06-17 13:15:36.016556
1059	IL PICCOLO MOLO	392 152 8639	\N	\N	Via Dignano d'Istria, 51,00177 Roma RM	\N	\N	Ristorante;Ristorante di pesce	5	2025-06-17 13:15:36.016556
1060	Fraschetterica Vini e Taglieri	392 110 7141	\N	https://www.facebook.com/fraschettERICA	P.za Riccardo Balsamo Crivelli, 9-10,00159 Roma RM	\N	\N	Ristorante;Birreria;Hamburger;Pub;Ristorante per aperitivi	107	2025-06-17 13:15:36.016556
1061	Quel che c’è laboratorio Di Cucina	391 778 6748	\N	\N	Via Torino, 129,00184 Roma RM	\N	\N	Ristorante	1409	2025-06-17 13:15:36.016556
1062	Hokusai Ramen	391 407 9851	hokusairamen@hotmail.com,info@localweb.it	http://www.hokusairamen.it/	Via Prenestina, 123,00176 Roma RM	https://www.instagram.com/hokusai_ramen	https://www.facebook.com/HokusaiRamen	Ristorante ramen;Specialità curry giapponese;Ristorante giapponese;Specialità okonomiyaki;Ristorante di takoyaki;Ristorante vegetariano	1207	2025-06-17 13:15:36.016556
1063	Allahor Dan Restaurant E Fast Food Roma	389 948 8652	\N	\N	Via della Marranella, 72/A,00176 Roma RM	\N	\N	Ristorante	35	2025-06-17 13:15:36.016556
1064	Rosticceria HARU	389 917 2829	\N	\N	Via delle Mimose, 38,00172 Roma RM	\N	\N	Ristorante giapponese	21	2025-06-17 13:15:36.016556
1065	Zio Pizzeria - Ristorante & Pizzeria	389 653 0853	\N	http://www.dalodi.it/	Via Fanfulla da Lodi, 72/A,00176 Roma RM	https://www.instagram.com/dalodi_pigneto	https://www.facebook.com/DalodiFoodGarden	Ristorante;Pizzeria	851	2025-06-17 13:15:36.016556
1066	Atlas - Cucina Marocchina	389 527 6364	\N	\N	Via degli Aceri, 104,00172 Roma RM	\N	\N	Ristorante marocchino	88	2025-06-17 13:15:36.016556
1067	Ali Baba	388 651 8978	alib38573@gmail.com,info@localweb.it	https://alibabapizzeriakebab.it/	Via Prenestina, 1184,00132 Roma RM	\N	https://www.facebook.com/alibabakebabroma,https://www.facebook.com/Ali-Bab	Negozio di kebab;Ristorante	44	2025-06-17 13:15:36.016556
1068	Ecchice	388 640 6156	\N	\N	Via Baldassarre Orero, 48,00159 Roma RM	\N	\N	Ristorante	254	2025-06-17 13:15:36.016556
1069	MamaMomo - Cucina Ibrida & Cocktail Bar	388 388 0523	\N	http://www.mamamomo.it/	Via del Pigneto, 111,00176 Roma RM	https://www.instagram.com/mamamomo.pigneto	https://www.facebook.com/mamamomo.pigneto	Ristorante;Locale specializzato in cocktail	195	2025-06-17 13:15:36.016556
1070	BirrEspritz	380 763 4115	\N	\N	Via Filippo Parlatore, 32,00171 Roma RM	\N	\N	Pub;Birreria all'aperto;Birreria;Ristorante per aperitivi	421	2025-06-17 13:15:36.016556
1071	Bobby Kebab Maxi Chicken-American	380 712 5732	\N	\N	Metro,Via del Pettirosso, 6/C,00169 Roma RM	\N	\N	Negozio di kebab;Ristorante	209	2025-06-17 13:15:36.016556
1072	Kebab alla brace, Roma	380 463 7616	\N	https://www.facebook.com/profile.php?id=100092006896546	Via dei Pioppi, 12,00172 Roma RM	\N	\N	Ristorante	121	2025-06-17 13:15:36.016556
1073	Ristorante Gerusalemme مطعم القدس	380 463 7616	\N	\N	Via dei Pioppi, 14,00172 Roma RM	\N	\N	Ristorante	1	2025-06-17 13:15:36.016556
1074	Ristorante Fraschetta Romana I CESARONI 2.0	379 195 9701	\N	https://www.facebook.com/FrittoPazzo/	Via Lacedonia, 3,00132 Roma RM	\N	\N	Ristorante;Friggitoria di pollo da asporto;Ristorante romano	257	2025-06-17 13:15:36.016556
1075	Saint Martin Halal Restaurant	377 598 5160	\N	\N	Via Tor de' Schiavi, 27,00172 Roma RM	\N	\N	Ristorante	108	2025-06-17 13:15:36.016556
1076	L’Ombralonga dal Veneziano	377 089 3293	\N	\N	Via Federico Delpino, 110,00171 Roma RM	\N	\N	Ristorante per aperitivi	1061	2025-06-17 13:15:36.016556
1077	Pro Kebab Pizza	376 271 7640	\N	\N	Viale della Serenissima, 121,00177 Roma RM	\N	\N	Ristorante	67	2025-06-17 13:15:36.016556
1078	Ristorante Da Nonna Catia - Cucina Romana e Pizzeria	376 250 5804	\N	\N	Viale Franco Angeli, 39/41,00155 Roma RM	\N	\N	Ristorante;Pizzeria	7	2025-06-17 13:15:36.016556
1079	Birreria Maulbeere	375 842 3477	\N	\N	Via dei Gelsi, 93,00171 Roma RM	\N	\N	Ristorante;Pub	498	2025-06-17 13:15:36.016556
1080	Anna - Osteria e brace	375 803 8717	info@annaosteriaebrace.it	https://annaosteriaebrace.it/	Via Pio Molajoni, 73,00159 Roma RM	https://www.instagram.com/anna_osteriaebrace	https://www.facebook.com/Annaosteriaebrace	Ristorante	248	2025-06-17 13:15:36.016556
1081	Byblos Restaurant Roma	375 745 4760	fedisrour5@gmail.com,info@localweb.it	http://byblosrestaurantroma.it/	Via Eurialo, 1e,00181 Roma RM	\N	\N	Ristorante libanese	357	2025-06-17 13:15:36.016556
1082	MADO Ristorante	375 678 3138	madoristorante@gmail.com	https://www.madoristorante.it/	Via Luigi Vittorio Bertarelli, 101,00159 Roma RM	https://www.instagram.com/mado.ristorante	https://www.facebook.com/RistoranteMADO	Ristorante italiano	213	2025-06-17 13:15:36.016556
1083	I Goliardi Roma	375 614 6292	\N	\N	Via Sardegna, 28,00187 Roma RM	\N	\N	Ristorante	461	2025-06-17 13:15:36.016556
1084	Osteria del Viandante	375 611 6101	\N	https://www.laprimaeventiecatering.it/servizi/cat-48-osteria-del-viandante	Via Filippo Meda, 51,00157 Roma RM	https://www.instagram.com/p/CV7wVdMl36S	https://www.facebook.com/La-Prima-Eventi-e-Catering-380362592751089	Ristorante	174	2025-06-17 13:15:36.016556
1085	Morbido	375 584 7399	info@morbidoburger.it	http://morbidoburger.it/	Via Sestio Calvino, 162,00174 Roma RM	https://www.instagram.com/morbidoburger	https://www.facebook.com/morbidoburger	Ristorante;Birreria;Locale specializzato in cocktail;Hamburger;Pub;Steakhouse	1931	2025-06-17 13:15:36.016556
1086	Pinsa ok prenestina	375 538 6423	chianettaalessio@gmail.com,x22chianettaalessio@gmail.com,x22spiritdistribuzione@tiscali.it,asxvmprobertest@gmail.com,smart.journey.prober@gmail.com	https://g.co/kgs/PkmhKf	Via Rocca D'Evandro, 14,00132 Roma RM	https://www.instagram.com/pinsa_ok_prenestina	https://www.facebook.com/pinsaok	Pizza da asporto;Ristorante di döner kebab;Piadineria;Pizzeria a domicilio;Paninoteca;Ristorante vegano;Ristorante vegetariano	73	2025-06-17 13:15:36.016556
1087	KRAM Pigneto	375 538 5970	\N	https://kram-pigneto.com/	Via Gentile da Mogliano, 26,00176 Roma RM	https://www.instagram.com/krampigneto	https://www.facebook.com/krampigneto	Ristorante;Locale specializzato in cocktail	539	2025-06-17 13:15:36.016556
1088	In Casa Food & Drink	375 515 0943	\N	\N	Via Felice de Andreis,Via Lorenzo Delleani, 31,00155 Roma RM	\N	\N	Pizzeria;Ristorante	33	2025-06-17 13:15:36.016556
1089	Chez Hela - ristorante tunisino	371 619 6708	\N	\N	Viale della Bella Villa, 55c,00172 Roma RM	\N	\N	Ristorante	28	2025-06-17 13:15:36.016556
1090	La locanda del fornaio	371 114 4891	\N	https://lalocandadelfornaio.eatbu.com/?lang=it	Via Collatina Vecchia, 63,00155 Roma RM	\N	\N	Ristorante	388	2025-06-17 13:15:36.016556
1091	Resto Of Kazuya	370 146 4412	mishima937@gmail.com	https://sites.google.com/view/kazuyamishima/home	Via dei Platani, 185,00172 Roma RM	\N	\N	Ristorante di cucina dell'Anhui	\N	2025-06-17 13:15:36.016556
1092	AROS food & drink	366 385 3645	\N	https://www.instagram.com/aros_pigneto/	Via del Pigneto, 121/F,00176 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/aros_pigneto,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante per aperitivi	32	2025-06-17 13:15:36.016556
1093	La Scarpetteria	366 354 9410	\N	https://instagram.com/lascarpetteria_pigneto?utm_medium=copy_link	Via Braccio da Montone, 3,00176 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/lascarpetteria_pigneto,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante	150	2025-06-17 13:15:36.016556
1094	小杨点心店	366 215 7102	\N	\N	Città metropolitana di Roma Capitale, Roma,Via dell'Omo,邮政编码: 00155	\N	\N	Ristorante specializzato in colazioni	1	2025-06-17 13:15:36.016556
1095	Ceibo Sapori	366 110 9448	ceibosapori@gmail.com	http://ceibosapori.it/	Via Bartolomeo Perestrello, 35/37,00176 Roma RM	https://www.instagram.com/ceibosapori	https://it-it.facebook.com/ceibosapori	Ristorante argentino	671	2025-06-17 13:15:36.016556
1096	RomAntica	357 398 7119	ristorante.romantica@gmail.com,info@romanticaristorante.it	https://romanticaristorante.it/	Via Emanuele Filiberto, 52,00185 Roma RM	https://www.instagram.com/romantica_ristoranteroma,https://www.instagram.com/ristoranteromanticaroma	https://www.facebook.com/ristoranteromanticaroma	Ristorante;Caffetteria	1812	2025-06-17 13:15:36.016556
1097	Mun Sushi Bar - Centocelle	351 996 6819	\N	http://www.munsushibar.com/	Via Giovanni Arcangeli, 11,00171 Roma RM	https://www.instagram.com/munsushibar	https://www.facebook.com/munsushibar	Ristorante di sushi;Sushi takeaway	321	2025-06-17 13:15:36.016556
1098	La Nuova Piazzetta	351 940 4029	\N	https://lanuovapiazzetta.shop/	Vicolo del Buon Consiglio, 23/a,00184 Roma RM	\N	\N	Ristorante italiano	36963	2025-06-17 13:15:36.016556
1099	Zurla	351 841 9604	info@zurla68.it	https://zurla68.it/	Via Placido Zurla, 66/70,00176 Roma RM	\N	\N	Ristorante;Locale specializzato in cocktail	64	2025-06-17 13:15:36.016556
1100	Ape Gourmet	351 834 4788	\N	\N	Viale Alessandrino, 552/A,00172 Roma RM	\N	\N	Ristorante per aperitivi	43	2025-06-17 13:15:36.016556
1101	Taste of Lahore	351 755 7419	\N	\N	Via dell'Aquila Reale, 8,00169 Roma RM	\N	\N	Ristorante di döner kebab	3	2025-06-17 13:15:36.016556
1102	Trattoria Da Biagio Pizzeria	351 730 4141	\N	\N	Via Silvio Benco, 42,00177 Roma RM	\N	\N	Ristorante	\N	2025-06-17 13:15:36.016556
1103	Pizzeria Piu' Tavola Calda	351 709 4704	\N	\N	Viale Alessandrino, 64,00172 Roma RM	\N	\N	Ristorante	3	2025-06-17 13:15:36.016556
1104	Ristorante di pesce da angelo’s	351 692 6439	\N	https://social.quandoo.com/en/groups/a-tutto-pesce-togliatti-ristorante-da-angelo-101725	Viale Palmiro Togliatti, 663,00172 Roma RM	https://www.instagram.com/atuttopescetogliatti	\N	Ristorante di pesce	262	2025-06-17 13:15:36.016556
1105	Pizzeria La Schiaffona	351 674 2233	\N	\N	V. di Tor Cervara, 281,00155 Roma RM	\N	\N	Ristorante	23	2025-06-17 13:15:36.016556
1106	Woods - Centocelle	351 628 9382	\N	\N	Via dei Platani, 117,00172 Roma RM	\N	\N	Ristopub;Locale specializzato in cocktail;Ristorante	309	2025-06-17 13:15:36.016556
1107	Assolo Mare	351 554 4342	\N	\N	Piazza delle Camelie, 18,00172 Roma RM	\N	\N	Ristorante di pesce	655	2025-06-17 13:15:36.016556
1108	CHARSI KABANA KEBAB	351 394 5711	\N	\N	Piazza dei Gerani, 27/28,00172 Roma RM	\N	\N	Ristorante	92	2025-06-17 13:15:36.016556
1109	The Village American Restaurant	351 254 9591	\N	\N	Via Federico Turano, 44,00155 Roma RM	\N	\N	Ristorante	128	2025-06-17 13:15:36.016556
1110	Franco quattrini	351 204 5219	\N	\N	Viale Palmiro Togliatti, 972,00171 Roma RM	\N	\N	Ristorante	\N	2025-06-17 13:15:36.016556
1111	Il Forno	351 144 7118	\N	https://sites.google.com/view/il-forno-enrico/home-page	Via Ferentino,00172 Roma RM	\N	\N	Ristorante	\N	2025-06-17 13:15:36.016556
1112	Ristoriente - Ristorante Orientale	351 039 2336	\N	\N	Via Bitonto, 22,00133 Roma RM	\N	\N	Ristorante cinese;Ristorante asiatico;Ristorante	158	2025-06-17 13:15:36.016556
1113	Casale de Santis Carne alla Grigia | Ristorante	350 019 3940	\N	\N	Via Labico, 112a,00177 Roma RM	\N	\N	Ristorante	37	2025-06-17 13:15:36.016556
1114	EKISUSHI	349 707 0376	\N	\N	P.za Riccardo Balsamo Crivelli, 13,00159 Roma RM	\N	\N	Ristorante giapponese	402	2025-06-17 13:15:36.016556
1115	Eufrosino Osteria	348 588 3932	\N	\N	Via di Tor Pignattara, 188,00177 Roma RM	\N	\N	Ristorante italiano	522	2025-06-17 13:15:36.016556
1116	Cumbo Bistrot Roma	348 454 4592	\N	\N	86A,V. Collatina, 86,00177 Roma RM	\N	\N	Bistrò;Pizzeria;Ristorante	729	2025-06-17 13:15:36.016556
1117	Biosteria saltatempo	348 450 5864	info@lsa100celle.org	https://www.lsa100celle.org/biosteria-saltatempo/	Viale della Primavera, 319 B,00172 Roma RM	\N	https://www.facebook.com/lsa100celle,https://www.facebook.com/Biosteria-saltatempo-a-Centocelle-260270830764246	Ristorante	21	2025-06-17 13:15:36.016556
1118	Carbone Ar'dente	348 288 0548	\N	https://carbone-ar-dente.eatbu.com/?lang=it	Via di Torrenova, 84,00133 Roma RM	\N	\N	Ristorante	310	2025-06-17 13:15:36.016556
1119	Imperio Inca II	347 976 0895	\N	\N	Via Renzo da Ceri, 22,00176 Roma RM	\N	\N	Ristorante peruviano	414	2025-06-17 13:15:36.016556
1120	Vrasciò	347 726 0388	info@vrascio.it	http://www.vrascio.it/	Via del Pigneto, 79,Via del Pigneto, 77,00176 Roma RM	https://www.instagram.com/vrascioroma	https://www.facebook.com/vrascioroma	Ristopub;Ristorante per aperitivi	227	2025-06-17 13:15:36.016556
1121	Osteria Fraschetteria "dallo CHEF"	347 578 0093	\N	https://www.facebook.com/licoccetti/	Viale Palmiro Togliatti, 1627,00155 Roma RM	\N	\N	Ristorante romano	652	2025-06-17 13:15:36.016556
1122	Maga's Burger Pigneto	347 485 0633	\N	\N	Via del Pigneto, 40a,00176 Roma RM	\N	\N	Hamburger;Ristorante americano	245	2025-06-17 13:15:36.016556
1123	FAD Burger and Bistrot	347 423 3068	\N	https://www.fadburgerbistrot.it/	Viale delle Orchidee, 45,00171 Roma RM	https://www.instagram.com/fadcentocelle	https://www.facebook.com/fadcentocelle	Ristorante;Servizio di catering;Sala giochi per bambini;Caffetteria per bambini;Club per bambini;Servizi per feste per bambini;Hamburger;Cucina italiana meridionale	442	2025-06-17 13:15:36.016556
1124	Ristorante da Sbardella	347 199 1247	\N	https://m.facebook.com/ristorantesbardella/	Via Achille Vertunni, 97,00155 Roma RM	\N	\N	Ristorante;Ristorante italiano	148	2025-06-17 13:15:36.016556
1125	Idillio-23	347 185 5708	\N	https://www.cucinaoperaia.com/	Via Augusto Dulceri, 29,00176 Roma RM	\N	\N	Ristorante;Ristorante italiano;Enoteca	375	2025-06-17 13:15:36.016556
1126	Plant 42	347 087 8786	\N	\N	Piazza dei Mirti, 42,00172 Roma RM	\N	\N	Ristorante	348	2025-06-17 13:15:36.016556
1127	Bhabi'Restaurant بھابھی ریسٹورنٹ	347 050 5010	\N	\N	Via Policastro, 15,00177 Roma RM	\N	\N	Ristorante	134	2025-06-17 13:15:36.016556
1128	Il Mendicante	346 438 6530	email@esempio.com,info@volontaricapitanoultimo.it	https://www.volontaricapitanoultimo.it/	Via della Tenuta della Mistica, 55,00155 Roma RM	\N	https://www.facebook.com/associazionevolontaricapitanoultimo	Ristorante	87	2025-06-17 13:15:36.016556
1129	SoMa Restaurant - Cocktail Mixology	345 113 3514	\N	\N	Via Tor de' Schiavi, 268,00171 Roma RM	\N	\N	Ristorante;Locale specializzato in cocktail;Ristorante per aperitivi	110	2025-06-17 13:15:36.016556
1130	Good Sushi	344 750 2994	\N	\N	Via Prenestina, 1019,00155 Roma RM	\N	\N	Ristorante di sushi	1833	2025-06-17 13:15:36.016556
1131	L'Arrosticino D'Oro	344 603 3247	\N	\N	Via degli Aceri, 72a,00172 Roma RM	\N	\N	Ristorante	74	2025-06-17 13:15:36.016556
1132	Ristopescheria Il Pesce D'Aprile	344 250 9306	\N	\N	Via del Torraccio di Torrenova, 203,00133 Roma RM	\N	\N	Ristorante	187	2025-06-17 13:15:36.016556
1133	Cucina Cinese	342 795 9287	\N	\N	Via Giacomo Bresadola, 76,00171 Roma RM	\N	\N	Ristorante tailandese	30	2025-06-17 13:15:36.016556
1134	"DOC" EnoBistrot - Cruderia & Cucina	342 746 4435	doccruderiabistrot@gmail.com	https://docenobistrot.it/	Via Giuseppe Giulietti, 5,00154 Roma RM	https://www.instagram.com/doccruderia.official	https://www.facebook.com/people	Ristorante;Bar;Bistrò;Enoteca	1015	2025-06-17 13:15:36.016556
1135	EGO Ristorante - Roma	342 547 0485	info@egorestaurant.it	https://www.egorestaurant.it/	Via Etruria, 35,00183 Roma RM	https://www.instagram.com/ego_ristorante	https://www.facebook.com/ego.ristorante	Ristorante	57	2025-06-17 13:15:36.016556
1136	La Bufala Allegra	342 518 6612	\N	http://www.labufalaallegra.it/	Via Raoul Chiodelli, 180,00132 Roma RM	https://www.instagram.com/labufalaallegra	https://www.facebook.com/la.bufala.allegra	Ristorante italiano;Specialità carne alla griglia;Ristorante di pesce;Pizzeria	2832	2025-06-17 13:15:36.016556
1137	Mr Beef Ristorante	342 102 9323	\N	https://mrbeef-roma.wixsite.com/mrbeef	Via di Tor Tre Teste, 345,00155 Roma RM	\N	\N	Ristorante;Pizzeria	616	2025-06-17 13:15:36.016556
1138	Grandi CAFFÉ	340 972 8555	\N	\N	V. Collatina, 5a,00177 Roma RM	\N	\N	Bar;Ristorante specializzato in colazioni;Caffè;Caffetteria;Pub	18	2025-06-17 13:15:36.016556
1139	Amistade	340 804 5102	annalisamocci62@gmail.com	https://www.ristoranteamistade.it/	Via Erasmo Gattamelata, 86,00176 Roma RM	https://www.instagram.com/ristorante_amistade	https://www.facebook.com/piccolapausamistade	Ristorante;Pizzeria	252	2025-06-17 13:15:36.016556
1140	Berardo Caffè Prenestina	340 057 4209	info@berardocaffeprenestina.it	http://www.berardocaffeprenestina.it/	Via Prenestina, 92,00176 Roma RM	https://www.instagram.com/berardocafferoma	https://www.facebook.com/profile.php?id=100063690864631	Ristorante;Pasticceria;Bar caffè;Enoteca	386	2025-06-17 13:15:36.016556
1141	La Fraschetta Tuscolana	339 677 8756	\N	https://www.facebook.com/www.lafraschettatuscolana.it	Via Caio Manilio, 6,00174 Roma RM	\N	\N	Ristorante;Ristorante italiano	1072	2025-06-17 13:15:36.016556
1142	Hostaria Romana Enrico	339 327 9233	\N	\N	Via dei Cluniacensi, 48,00100 Roma RM	\N	\N	Ristorante italiano	1199	2025-06-17 13:15:36.016556
1143	La Vecchia Cantina da Mauro Roma	339 110 5706	\N	https://www.facebook.com/La-vecchia-cantina-da-mauro-1557100364546979/	Via del Pigneto, 118,00176 Roma RM	\N	\N	Ristorante;Bar;Gastronomia;Negozio di vini	3	2025-06-17 13:15:36.016556
1144	Taberna Birra Vino	338 880 2055	\N	\N	Via Prenestina, 124,00176 Roma RM	\N	\N	Ristorante	58	2025-06-17 13:15:36.016556
1145	Gui Lin	338 618 6448	\N	\N	Via delle Robinie, 85,00172 Roma RM	\N	\N	Ristorante cinese	977	2025-06-17 13:15:36.016556
1146	Pizzeria Trattoria Da Antonio	338 422 6022	\N	https://pizzeriatrattoriadaantonio.metro.rest/?lang=it	Via degli Armenti, 93,00155 Roma RM	\N	\N	Ristorante;Pizzeria a domicilio;Pizzeria;Pizza da asporto	304	2025-06-17 13:15:36.016556
1147	O'Bistrot	338 227 4092	info@largovenue.com	https://www.largovenue.com/obistrot/	Via Biordo Michelotti, 4,00176 Roma RM	https://www.instagram.com/obistrot,https://www.instagram.com/largo_official	https://www.facebook.com/obistrotroma,https://www.facebook.com/largovenue,https://www.facebook.com/adpreferences	Ristorante	24	2025-06-17 13:15:36.016556
1148	Strade D'Europa	335 876 9359	\N	\N	Via dei Castani, 40,00172 Roma RM	\N	\N	Agenzia di visite turistiche;Ristorante di cibo locale;Centro visite	1	2025-06-17 13:15:36.016556
1149	Ristorante Africano Enqutatash	334 808 3965	ristorante.enqutatash@gmail.com	https://ristoranteafricanoenqutatash.it/	Viale della Stazione Prenestina, 55,00177 Roma RM	https://www.instagram.com/ristorante.africano.enqutatash	https://www.facebook.com/RistoranteAfricanoEnqutatash	Ristorante africano;Cucina dell'Africa orientale;Ristorante etiope;Ristorante	843	2025-06-17 13:15:36.016556
1150	Ristorante Cinese-Yuanwei	334 399 9593	\N	\N	Città metropolitana di Roma Capitale, Roma,Via Prenestina,邮政编码: 00155	\N	\N	Ristorante cinese	106	2025-06-17 13:15:36.016556
1151	Ristorante Bar Fioravanti	334 309 4160	\N	\N	Via Davide Campari, 14,00155 Roma RM	\N	\N	Ristorante	2	2025-06-17 13:15:36.016556
1152	tappo	334 195 7359	\N	\N	Via Casilina, 63 A,00182 Roma RM	\N	\N	Pub;Fornitore di alimenti e bevande per la ristorazione;Ristorante di cibo locale;Esportatore di prodotti alimentari e bevande;Produttore di alimentari	8	2025-06-17 13:15:36.016556
1153	Necci dal 1924	333 793 3760	info@necci1924.com	http://www.necci1924.com/	Via Fanfulla da Lodi, 68,00176 Roma RM	https://www.instagram.com/necci1924	https://www.facebook.com/necci1924	Ristorante;Caffè;Pasticceria	4177	2025-06-17 13:15:36.016556
1154	Corner Pigneto	333 770 0709	\N	\N	Piazza dei Condottieri, 45,00176 Roma RM	\N	\N	Bar;Bistrò;Ristorante per aperitivi	28	2025-06-17 13:15:36.016556
1155	BumBum Churrascaria	333 674 8050	\N	\N	Via delle Salvinie, 7,00172 Roma RM	\N	\N	Ristorante brasiliano	72	2025-06-17 13:15:36.016556
1156	Blu Marino	333 478 4786	info@ristoranteblumarino.it	http://ristoranteblumarino.it/	Via Terni, 29,00182 Roma RM	\N	\N	Ristorante di pesce	217	2025-06-17 13:15:36.016556
1158	OffSide Tor tre teste��������	331 975 5615	\N	\N	Via Giuseppe Candiani, 12,00155 Roma RM	\N	\N	Ristorante;Specialità carne alla griglia;Pizzeria	6	2025-06-17 13:15:36.016556
1159	Pastamore	331 807 8558	pastamore.pa@gmail.com,pastamoreborgopio1@gmail.com	http://pastamore.shop/	Via Prenestina, 232,00176 Roma RM	https://www.instagram.com/pastamoreitaly	\N	Bistrò;Bar;Internet cafè;Negozio di pasta fresca;Ristorante per aperitivi	459	2025-06-17 13:15:36.016556
1160	Il Conte Brillo Centocelle	331 664 3812	\N	\N	Via dei Gelsi, 72,00171 Roma RM	\N	\N	Ristorante	247	2025-06-17 13:15:36.016556
1161	Mrgda Ristorante cucina etiope & eritrea	329 933 3355	\N	https://www.mrgdarestaurant.it/	Via Prenestina, 182,00176 Roma RM	\N	\N	Ristorante	233	2025-06-17 13:15:36.016556
1162	Pigneto 32	329 855 7555	\N	\N	Via del Pigneto, 32,00176 Roma RM	\N	\N	Ristorante;Pub	166	2025-06-17 13:15:36.016556
1163	Trattoria Macelleria Picchiapò & Scottadito	329 854 9030	\N	\N	Viale Sacco e Vanzetti, 15,00155 Roma RM	\N	\N	Ristorante	441	2025-06-17 13:15:36.016556
1164	La Botte piccola (osteria metereopatica)	329 245 6062	\N	\N	Piazza delle Iris, 13a/b,00171 Roma RM	\N	\N	Ristorante	162	2025-06-17 13:15:36.016556
1165	Il Gaudio Ristorante Roma San Lorenzo	329 154 8556	info@ilgaudio.it	https://www.ilgaudio.it/	Via dei Volsci, 59,00185 Roma RM	https://www.instagram.com/ilgaudioristorante	https://www.facebook.com/ilgaudioristorante	Ristorante	348	2025-06-17 13:15:36.016556
1166	Bono Ristorante Griglieria - La Rustica	329 037 0476	\N	https://social.quandoo.com/en/groups/bono-ristorante-griglieria-la-rustica-101391	Via Valerico Laccetti, 26,00155 Roma RM	\N	\N	Ristorante	107	2025-06-17 13:15:36.016556
1167	Sospeso Enoteca • Vini naturali e cucina	328 562 9789	\N	\N	Via Gentile da Mogliano, 172,00176 Roma RM	\N	\N	Ristorante;Enoteca	308	2025-06-17 13:15:36.016556
1168	Bar Trattoria Da Silvan	328 535 2882	\N	\N	Largo Eduardo Talamo, 6,00185 Roma RM	\N	\N	Ristorante romano	399	2025-06-17 13:15:36.016556
1169	Ristorante Ottavio	328 355 9581	\N	\N	Via di S. Croce in Gerusalemme, 9,00185 Roma RM	\N	\N	Ristorante di pesce	451	2025-06-17 13:15:36.016556
1170	Terzo Tempo Bar - Risto - Pizza	328 251 5518	\N	\N	Largo Serafino Cevasco,00155 Roma RM	\N	\N	Ristorante;Bar;Pizzeria	579	2025-06-17 13:15:36.016556
1171	Roxy Pizzeria	328 164 1539	\N	https://www.facebook.com/ExPizzeriaMarino/	Via Giovanni Battista Delponte, 15/15a,00172 Roma RM	\N	\N	Pizzeria;Ristorante italiano	45	2025-06-17 13:15:36.016556
1172	DEJAVU ENOSTERIA_ IL VERO SUSHI DI CARNE 1°specializzato a ROMA	328 123 3102	\N	https://www.dejavusushiroma.it/	Via dei Gelsi, 1/B,00171 Roma RM	https://www.instagram.com/dejavu_enosteria,https://www.instagram.com/dejavu_sushi_di_carne,https://www.instagram.com/azienda_stella_manduria	https://www.facebook.com/DEJAVUenosteria,https://www.facebook.com/share,https://www.facebook.com/roberto.liberati	Ristorante fusion;Ristorante di sushi;Enoteca	645	2025-06-17 13:15:36.016556
1173	Sapore perú al pigneto	327 834 0466	\N	\N	Piazzale Prenestino, 25,00176 Roma RM	\N	\N	Ristorante peruviano	380	2025-06-17 13:15:36.016556
1174	Zero Punto Zero	327 628 2653	\N	\N	Viale Giorgio Morandi, 81,00155 Roma RM	\N	\N	Ristorante;Pizzeria	1178	2025-06-17 13:15:36.016556
1175	Ristorante Take Away Realismo Magico	327 558 5606	\N	https://www.facebook.com/realismomagicoroma1	Via Ruggero D'Altavilla, 10,00176 Roma RM	\N	\N	Ristorante colombiano	286	2025-06-17 13:15:36.016556
1176	Zeet & Zaatar	327 542 9204	\N	\N	Via degli Olivi, 49,00171 Roma RM	\N	\N	Ristorante vegano	237	2025-06-17 13:15:36.016556
1177	Lounge bar 135	327 442 3538	\N	https://www.instagram.com/lounge_bar_135?igsh=OTB4Y2hxcnpvbzk2	Via dei Platani, 135,00172 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/lounge_bar_135,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Bar;Locale specializzato in cocktail;Ristorante per aperitivi	52	2025-06-17 13:15:36.016556
1178	Spirito Pigneto	327 298 3900	info@club-spirito.com	http://www.club-spirito.com/	Via Fanfulla da Lodi, 53,00176 Roma RM	https://www.instagram.com/spirito_pigneto	https://www.facebook.com/spiritopigneto	Ristorante;Casinò;Cucina americana moderna;Terrazza panoramica;Locale specializzato in cocktail;Paninoteca	1003	2025-06-17 13:15:36.016556
1179	Primassaggiami (Pigneto)	327 234 5007	assaggiami2024@gmail.com,info@localweb.it	http://primassaggiami.it/	Piazza dei Condottieri, 6-7,00176 Roma RM	\N	\N	Ristorante	114	2025-06-17 13:15:36.016556
1180	Ritorante Cinese Le Yuan	327 028 6896	\N	\N	Via Muraccio di Rischiaro, 50,00155 Roma RM	\N	\N	Ristorante	12	2025-06-17 13:15:36.016556
1181	Pane Olio e Arrosticini	327 024 8519	bb94gg@gmail.com	https://www.paneolioarrosticini.it/	Via Tor de' Schiavi, 270,00171 Roma RM	https://www.instagram.com/paneolioarrosticinitordeschiav	https://www.facebook.com/paneolioearrosticini	Ristorante;Diner	613	2025-06-17 13:15:36.016556
1182	Togliatti Pizza & Kebab Halal	327 016 8560	\N	\N	Viale Palmiro Togliatti, 691/A,00172 Roma RM	\N	\N	Pizzeria;Ristorante	70	2025-06-17 13:15:36.016556
1183	Pizzeria Papanostro	324 820 3020	papanostro2021@gmail.com	https://www.papanostro.it/	Viale delle Orchidee, 2,00171 Roma RM	https://www.instagram.com/papanostropizzeria	https://www.facebook.com/share	Pizzeria;Ristorante	836	2025-06-17 13:15:36.016556
1184	La Fata Ignorante - Rooftop Restaurant & Bar	324 747 4306	\N	http://www.lafataignorante.it/	Via Firenze, 8,00184 Roma RM	\N	https://www.facebook.com/sharer.php?u=https%3A%2F%2Fwww.lafataignorante.it%2F	Ristorante italiano;Ristorante	953	2025-06-17 13:15:36.016556
1185	Risto-bar Cartagine	324 622 0497	\N	\N	Via degli Aceri, 116a/118,00171 Roma RM	\N	\N	Ristorante tunisino	18	2025-06-17 13:15:36.016556
1186	Beer Bubbles-Birreria	324 090 9009	birrificio22@gmail.com,2@gmail.com	https://www.beerbubblesroma.com/	Viale della Primavera, 22,00172 Roma RM	https://www.instagram.com/beerbubbles_roma	https://www.facebook.com/beerbubblesbirreria	Ristorante;Negozio di liquori;Locale notturno;Pub	1046	2025-06-17 13:15:36.016556
1187	Biosteria Dar Parucca - via Macerata al Pigneto	324 086 8361	\N	http://www.darparucca.it/	Via Macerata, 89,00176 Roma RM	https://www.instagram.com/dar_parucca_roma	https://www.facebook.com/Darparucca	Ristorante	1001	2025-06-17 13:15:36.016556
1188	Core Bistrot	320 973 4801	\N	https://www.instagram.com/core_bistrot?igsh=MWdndmZ6ZG8wOGJ1Yg==	71/B-F,Via delle Palme, 71,00171 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/core_bistrot,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Bistrò;Birreria;Locale specializzato in cocktail;Ristorante;Paninoteca;Ristorante per aperitivi	545	2025-06-17 13:15:36.016556
1189	RISTO MARRAKECH ROMA	320 961 6667	\N	https://www.instagram.com/ristomarrakech_roma?igsh=MTE0Ymxrb2hzNWJpdw%3D%3D&utm_source=qr	Via degli Aceri, 109,00172 Roma RM	https://www.instagram.com/rsrc.php,https://www.instagram.com/ristomarrakech_roma,https://www.instagram.com/_u,https://www.instagram.com/rsrc	\N	Ristorante marocchino	63	2025-06-17 13:15:36.016556
1190	Punto Zero	320 947 0715	ristorantepuntozero@gmail.com	https://ristorantepuntozero.it/	Via Gagliano del Capo, 113,00133 Roma RM	https://www.instagram.com/puntozero71	https://www.facebook.com/profile.php?id=100095283103694&#038;locale=pa_IN	Ristorante	108	2025-06-17 13:15:36.016556
1191	Sferico	320 888 9952	\N	\N	V. Collatina, 9b,00177 Roma RM	\N	\N	Ristorante	44	2025-06-17 13:15:36.016556
1192	Borgo Monteleone - Bontà, buon umore e brace	320 617 6704	\N	https://borgo-monteleone-roma.eatbu.com/?fbclid=PAAaatikWv0hl_d6QBqD5VlUDcnK5F_fGbaYWFokQFKOLwfN8iIH5iNAMPOGs&lang=it	Via dei Cluniacensi, 50,00159 Roma RM	\N	\N	Ristorante;Specialità carne alla griglia;Ristorante specializzato in piatti di carne;Pizzeria;Pizza da asporto;Ristorante per aperitivi	168	2025-06-17 13:15:36.016556
1193	Pokè e sushi	320 564 6055	\N	\N	Via di Acqua Bullicante, 103,00176 Roma RM	\N	\N	Ristorante giapponese	29	2025-06-17 13:15:36.016556
1194	Vini Taglieri e Ripieni	320 280 3033	\N	\N	Via Tancredi Cartella, 42,00159 Roma RM	\N	\N	Ristorante	886	2025-06-17 13:15:36.016556
1195	Gold Burger	320 273 7467	\N	http://www.goldburgerroma.it/	Via Carlo Errera, 10,00176 Roma RM	https://www.instagram.com/gold_burger_10	https://www.facebook.com/Goldburger18	Ristorante	87	2025-06-17 13:15:36.016556
1196	Ristorante cinese BBQKEN	320 176 9442	feedback@tiktok.com	https://www.tiktok.com/@bbqken0?_t=8adbAhnk2a6&_r=1	Piazzale Prenestino, 33,00176 Roma RM	\N	\N	Ristorante cinese con consegna a domicilio;Ristorante cinese	152	2025-06-17 13:15:36.016556
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.users (id, username, password, nome_commerciale, created_at) FROM stdin;
1	admin	password	Administrator	2025-06-16 08:50:54.514895
\.


--
-- Name: conversion_rates_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.conversion_rates_id_seq', 1, true);


--
-- Name: custom_views_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.custom_views_id_seq', 15, true);


--
-- Name: daily_activities_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.daily_activities_id_seq', 19, true);


--
-- Name: daily_activity_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.daily_activity_logs_id_seq', 22, true);


--
-- Name: daily_goals_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.daily_goals_id_seq', 1, true);


--
-- Name: lead_notes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.lead_notes_id_seq', 26, true);


--
-- Name: leads_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.leads_id_seq', 1196, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: neondb_owner
--

SELECT pg_catalog.setval('public.users_id_seq', 1, true);


--
-- Name: conversion_rates conversion_rates_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.conversion_rates
    ADD CONSTRAINT conversion_rates_pkey PRIMARY KEY (id);


--
-- Name: custom_views custom_views_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.custom_views
    ADD CONSTRAINT custom_views_pkey PRIMARY KEY (id);


--
-- Name: daily_activities daily_activities_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.daily_activities
    ADD CONSTRAINT daily_activities_pkey PRIMARY KEY (id);


--
-- Name: daily_activity_logs daily_activity_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.daily_activity_logs
    ADD CONSTRAINT daily_activity_logs_pkey PRIMARY KEY (id);


--
-- Name: daily_goals daily_goals_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.daily_goals
    ADD CONSTRAINT daily_goals_pkey PRIMARY KEY (id);


--
-- Name: lead_notes lead_notes_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.lead_notes
    ADD CONSTRAINT lead_notes_pkey PRIMARY KEY (id);


--
-- Name: leads leads_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_unique UNIQUE (username);


--
-- Name: custom_views custom_views_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.custom_views
    ADD CONSTRAINT custom_views_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: daily_activity_logs daily_activity_logs_lead_id_leads_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.daily_activity_logs
    ADD CONSTRAINT daily_activity_logs_lead_id_leads_id_fk FOREIGN KEY (lead_id) REFERENCES public.leads(id) ON DELETE CASCADE;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO neon_superuser WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON TABLES TO neon_superuser WITH GRANT OPTION;


--
-- PostgreSQL database dump complete
--

