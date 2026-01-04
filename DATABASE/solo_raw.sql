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

