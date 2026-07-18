
export type LanguageCode = 'en' | 'es' | 'pt' | 'de' | 'fr' | 'it' | 'ru';

export interface TranslationDict {
  // Common
  continue: string;
  back: string;
  initialize: string;
  status: string;
  ok: string;
  
  // Registration
  registration_title: string;
  identity_sync: string;
  security_protocol: string;
  full_name: string;
  email_address: string;
  password: string;
  confirm_password: string;
  security_standard: string;
  min_8_chars: string;
  mixed_case: string;
  include_numbers: string;
  symbols: string;
  encryption_verified: string;
  misalignment_detected: string;
  continue_to_security: string;
  initialize_profile: string;
  back_to_identity: string;
  back_to_terminal: string;
  next_step: string;
  sync_complete: string;

  // System Initialization (language screen)
  system_initialization: string;
  nutritional_protocol: string;
  downloading_neural_assets: string;
  neural_link_established: string;
  gemini_sync_active: string;
  initialize_protocol: string;
  status_awaiting: string;
  status_syncing: string;
  status_ready: string;

  // Login
  access_protocol: string;
  access_key: string;
  forgot_password: string;
  authorize: string;
  create_account_link: string;
  authenticating: string;
  verifying_neural_signature: string;
  biometric_login: string;

  // Validation
  invalid_email: string;
  password_too_short: string;
  passwords_mismatch: string;

  // Activity Sync
  calibrating_baseline: string;
  pal_description: string;
  sedentary: string;
  lightly_active: string;
  moderately_active: string;
  active: string;
  very_active: string;
  elite: string;
  analyzing_metabolic_speed: string;
  target_pal_value: string;
  confirm_activities: string;

  // Sport Intelligence
  sport_intelligence: string;
  activity_profiling: string;
  ai_briefing: string;
  search_activities: string;
  days_per_week: string;
  minutes_per_session: string;
  est_weekly_burn: string;
  analyzing_mets: string;
  
  // Biometric Scanner
  biometric_scanner: string;
  medical_terminal: string;
  age: string;
  height: string;
  weight: string;
  body_fat: string;
  system_advice: string;
  process_data: string;
  initialize_metabolism: string;
  body_fat_advice: string;
  bmi_status: string;
  index: string;
  yrs: string;
  
  // Sports (Searchable)
  sports: Record<string, string>;
}

const translations: Record<LanguageCode, TranslationDict> = {
  en: {
    continue: "Continue",
    back: "Back",
    initialize: "Initialize",
    status: "Status",
    ok: "OK",
    registration_title: "New_Subject Registration",
    identity_sync: "Identity_Sync",
    security_protocol: "Security_Protocol",
    full_name: "Full_Name",
    email_address: "Email_Address",
    password: "Access_Password",
    confirm_password: "Confirm_Password",
    security_standard: "Security_Standard",
    min_8_chars: "8+ Chars",
    mixed_case: "A-z Case",
    include_numbers: "0-9 Digits",
    symbols: "Symbols",
    encryption_verified: "Encryption_Verified",
    misalignment_detected: "Misalignment Detected",
    continue_to_security: "CONTINUE_TO_SECURITY",
    initialize_profile: "INITIALIZE_PROFILE",
    back_to_identity: "Back_to_Identity",
    back_to_terminal: "Back_to_Terminal",
    next_step: "NEXT_STEP",
    sync_complete: "SYNC_COMPLETE. PROTOCOL_INITIALIZED.",
    system_initialization: "SYSTEM_INITIALIZATION",
    nutritional_protocol: "NUTRITIONAL_PROTOCOL",
    downloading_neural_assets: "Downloading_Neural_Assets...",
    neural_link_established: "NEURAL_LINK_ESTABLISHED",
    gemini_sync_active: "GEMINI_SYNC_ACTIVE",
    initialize_protocol: "INITIALIZE PROTOCOL",
    status_awaiting: "Awaiting_Protocol",
    status_syncing: "Syncing...",
    status_ready: "Ready_to_Deploy",
    access_protocol: "ACCESS_PROTOCOL",
    access_key: "Access_Key",
    forgot_password: "Forgot Password?",
    authorize: "AUTHORIZE",
    create_account_link: "NEW_USER? CREATE_ACCOUNT_LINK",
    authenticating: "Authenticating...",
    verifying_neural_signature: "VERIFYING_NEURAL_SIGNATURE...",
    biometric_login: "Biometric Login",
    invalid_email: "Invalid Email Address",
    password_too_short: "Password too short (min 8 chars)",
    passwords_mismatch: "Passwords do not match",
    calibrating_baseline: "CALIBRATING BASELINE",
    pal_description: "Your PAL (Physical Activity Level) is the metabolic multiplier for your BMR. Select the one that matches your daily routine.",
    sedentary: "Sedentary",
    lightly_active: "Lightly Active",
    moderately_active: "Moderately Active",
    active: "Active",
    very_active: "Very Active",
    elite: "Elite Athlete",
    analyzing_metabolic_speed: "SYSTEM_STATUS: ANALYZING_METABOLIC_SPEED...",
    target_pal_value: "TARGET_PAL_VALUE",
    confirm_activities: "Confirm Activities",
    sport_intelligence: "Sport_Intelligence",
    activity_profiling: "Activity Profiling",
    ai_briefing: "AI_BRIEFING: Specific sports trigger EPOC (Afterburn) effects. Add all weekly activities for a high-precision metabolic fusion.",
    search_activities: "Search Activities...",
    days_per_week: "Days per week",
    minutes_per_session: "Minutes per session",
    est_weekly_burn: "EST_WEEKLY_BURN",
    analyzing_mets: "AI_ENGINE: ANALYZING_CUMULATIVE_METS...",
    biometric_scanner: "Biometric Scanner",
    medical_terminal: "Medical Terminal",
    age: "Age",
    height: "Height",
    weight: "Weight",
    body_fat: "Body Fat",
    system_advice: "System Advice",
    process_data: "Process Data",
    initialize_metabolism: "INITIALIZE_METABOLISM",
    body_fat_advice: "Body Fat % enables Lean Mass tracking. Optional but recommended.",
    bmi_status: "BMI_STATUS",
    index: "Index",
    yrs: "yrs",
    sports: {
      "football": "Football",
      "soccer": "Soccer",
      "basketball": "Basketball",
      "tennis": "Tennis",
      "running": "Running",
      "cycling": "Cycling",
      "swimming": "Swimming",
      "gym": "Gym / Weightlifting",
      "yoga": "Yoga",
      "crossfit": "Crossfit"
    }
  },
  es: {
    continue: "Continuar",
    back: "Atrás",
    initialize: "Inicializar",
    status: "Estado",
    ok: "OK",
    registration_title: "Registro de Nuevo_Sujeto",
    identity_sync: "Sincronización_Identidad",
    security_protocol: "Protocolo_Seguridad",
    full_name: "Nombre_Completo",
    email_address: "Correo_Electrónico",
    password: "Contraseña_Acceso",
    confirm_password: "Confirmar_Contraseña",
    security_standard: "Estándar_Seguridad",
    min_8_chars: "8+ Caracteres",
    mixed_case: "Mayús/Minús",
    include_numbers: "Números (0-9)",
    symbols: "Símbolos",
    encryption_verified: "Encriptación_Verificada",
    misalignment_detected: "Desalineación Detectada",
    continue_to_security: "CONTINUAR_A_SEGURIDAD",
    initialize_profile: "INICIALIZAR_PERFIL",
    back_to_identity: "Volver_a_Identidad",
    back_to_terminal: "Volver_al_Terminal",
    next_step: "SIGUIENTE_PASO",
    sync_complete: "SINCRONIZACIÓN_COMPLETA. PROTOCOLO_INICIALIZADO.",
    system_initialization: "INICIALIZACIÓN_DEL_SISTEMA",
    nutritional_protocol: "PROTOCOLO_NUTRICIONAL",
    downloading_neural_assets: "Descargando_Activos_Neuronales...",
    neural_link_established: "ENLACE_NEURONAL_ESTABLECIDO",
    gemini_sync_active: "GEMINI_SYNC_ACTIVO",
    initialize_protocol: "INICIALIZAR PROTOCOLO",
    status_awaiting: "Esperando_Protocolo",
    status_syncing: "Sincronizando...",
    status_ready: "Listo_Para_Desplegar",
    access_protocol: "PROTOCOLO_DE_ACCESO",
    access_key: "Clave_Acceso",
    forgot_password: "¿Olvidaste tu Contraseña?",
    authorize: "AUTORIZAR",
    create_account_link: "¿NUEVO_USUARIO? CREAR_CUENTA",
    authenticating: "Autenticando...",
    verifying_neural_signature: "VERIFICANDO_FIRMA_NEURONAL...",
    biometric_login: "Inicio Biométrico",
    invalid_email: "Correo Electrónico Inválido",
    password_too_short: "Contraseña muy corta (mín 8 carac.)",
    passwords_mismatch: "Las contraseñas no coinciden",
    calibrating_baseline: "CALIBRANDO LÍNEA BASE",
    pal_description: "Tu PAL (Nivel de Actividad Física) es el multiplicador metabólico para tu BMR. Selecciona el que mejor se adapte a tu rutina diaria.",
    sedentary: "Sedentario",
    lightly_active: "Ligeramente Activo",
    moderately_active: "Moderadamente Activo",
    active: "Activo",
    very_active: "Muy Activo",
    elite: "Atleta de Élite",
    analyzing_metabolic_speed: "ESTADO_SISTEMA: ANALIZANDO_VELOCIDAD_METABÓLICA...",
    target_pal_value: "VALOR_PAL_OBJETIVO",
    confirm_activities: "Confirmar Actividades",
    sport_intelligence: "Inteligencia_Deportiva",
    activity_profiling: "Perfilado de Actividad",
    ai_briefing: "INFORME_IA: Deportes específicos activan efectos EPOC (Post-combustión). Añade todas las actividades semanales para una fusión metabólica de alta precisión.",
    search_activities: "Buscar Actividades...",
    days_per_week: "Días por semana",
    minutes_per_session: "Minutos por sesión",
    est_weekly_burn: "QUEMA_SEMANAL_EST",
    analyzing_mets: "MOTOR_IA: ANALIZANDO_METS_ACUMULADOS...",
    biometric_scanner: "Escáner Biométrico",
    medical_terminal: "Terminal Médica",
    age: "Edad",
    height: "Altura",
    weight: "Peso",
    body_fat: "Grasa Corporal",
    system_advice: "Aviso del Sistema",
    process_data: "Procesar Datos",
    initialize_metabolism: "INICIALIZAR_METABOLISMO",
    body_fat_advice: "El % de grasa corporal permite el seguimiento de la masa magra. Opcional pero recomendado.",
    bmi_status: "ESTADO_IMC",
    index: "Índice",
    yrs: "años",
    sports: {
      "fútbol": "Fútbol",
      "baloncesto": "Baloncesto",
      "tenis": "Tenis",
      "correr": "Correr",
      "ciclismo": "Ciclismo",
      "natación": "Natación",
      "gimnasio": "Gimnasio / Pesas",
      "yoga": "Yoga",
      "crossfit": "Crossfit"
    }
  },
  pt: {
    continue: "Continuar",
    back: "Voltar",
    initialize: "Inicializar",
    status: "Status",
    ok: "OK",
    registration_title: "Registro de Novo_Sujeito",
    identity_sync: "Sincronização_Identidade",
    security_protocol: "Protocolo_Segurança",
    full_name: "Nome_Completo",
    email_address: "Endereço_Email",
    password: "Senha_Acesso",
    confirm_password: "Confirmar_Senha",
    security_standard: "Padrão_Segurança",
    min_8_chars: "8+ Caracteres",
    mixed_case: "Maiúsc/Minúsc",
    include_numbers: "Números (0-9)",
    symbols: "Símbolos",
    encryption_verified: "Criptografia_Verificada",
    misalignment_detected: "Desalinhamento Detectado",
    continue_to_security: "CONTINUAR_PARA_SEGURANÇA",
    initialize_profile: "INICIALIZAR_PERFIL",
    back_to_identity: "Voltar_para_Identidade",
    back_to_terminal: "Voltar_ao_Terminal",
    next_step: "PRÓXIMO_PASSO",
    sync_complete: "SINCRONIZAÇÃO_COMPLETA. PROTOCOLO_INICIALIZADO.",
    system_initialization: "INICIALIZAÇÃO_DO_SISTEMA",
    nutritional_protocol: "PROTOCOLO_NUTRICIONAL",
    downloading_neural_assets: "Baixando_Ativos_Neurais...",
    neural_link_established: "LINK_NEURAL_ESTABELECIDO",
    gemini_sync_active: "GEMINI_SYNC_ATIVO",
    initialize_protocol: "INICIALIZAR PROTOCOLO",
    status_awaiting: "Aguardando_Protocolo",
    status_syncing: "Sincronizando...",
    status_ready: "Pronto_Para_Implantar",
    access_protocol: "PROTOCOLO_DE_ACESSO",
    access_key: "Chave_Acesso",
    forgot_password: "Esqueceu sua Senha?",
    authorize: "AUTORIZAR",
    create_account_link: "NOVO_USUÁRIO? CRIAR_CONTA",
    authenticating: "Autenticando...",
    verifying_neural_signature: "VERIFICANDO_ASSINATURA_NEURAL...",
    biometric_login: "Login Biométrico",
    invalid_email: "Endereço de Email Inválido",
    password_too_short: "Senha muito curta (mín 8 carac.)",
    passwords_mismatch: "As senhas não coincidem",
    calibrating_baseline: "CALIBRANDO LINHA DE BASE",
    pal_description: "Seu PAL (Nível de Atividade Física) é o multiplicador metabólico para sua TMB. Selecione o que melhor se adapta à sua rotina diária.",
    sedentary: "Sedentário",
    lightly_active: "Levemente Ativo",
    moderately_active: "Moderadamente Ativo",
    active: "Ativo",
    very_active: "Muito Ativo",
    elite: "Atleta de Elite",
    analyzing_metabolic_speed: "STATUS_SISTEMA: ANALISANDO_VELOCIDADE_METABÓLICA...",
    target_pal_value: "VALOR_PAL_ALVO",
    confirm_activities: "Confirmar Atividades",
    sport_intelligence: "Inteligência_Esportiva",
    activity_profiling: "Perfil de Atividade",
    ai_briefing: "INFORME_IA: Esportes específicos ativam efeitos EPOC (Pós-combustão). Adicione todas as atividades semanais para uma fusão metabólica de alta precisão.",
    search_activities: "Buscar Actividades...",
    days_per_week: "Dias por semana",
    minutes_per_session: "Minutos por sessão",
    est_weekly_burn: "QUEIMA_SEMANAL_EST",
    analyzing_mets: "MOTOR_IA: ANALISANDO_METS_CUMULATIVOS...",
    biometric_scanner: "Scanner Biométrico",
    medical_terminal: "Terminal Médico",
    age: "Idade",
    height: "Altura",
    weight: "Peso",
    body_fat: "Gordura Corporal",
    system_advice: "Aviso do Sistema",
    process_data: "Processar Dados",
    initialize_metabolism: "INICIALIZAR_METABOLISMO",
    body_fat_advice: "O % de gordura corporal permite o rastreamento da massa magra. Opcional, mas recomendado.",
    bmi_status: "STATUS_IMC",
    index: "Índice",
    yrs: "anos",
    sports: {
      "futebol": "Futebol",
      "basquete": "Basquete",
      "tênis": "Tênis",
      "corrida": "Corrida",
      "ciclismo": "Ciclismo",
      "natação": "Natação",
      "academia": "Academia / Musculação",
      "yoga": "Yoga",
      "crossfit": "Crossfit"
    }
  },
  de: {
    continue: "Weiter",
    back: "Zurück",
    initialize: "Initialisieren",
    status: "Status",
    ok: "OK",
    registration_title: "Neue_Subjekt Registrierung",
    identity_sync: "Identitäts_Sync",
    security_protocol: "Sicherheits_Protokoll",
    full_name: "Vollständiger_Name",
    email_address: "E-Mail_Adresse",
    password: "Zugangs_Passwort",
    confirm_password: "Passwort_Bestätigen",
    security_standard: "Sicherheits_Standard",
    min_8_chars: "8+ Zeichen",
    mixed_case: "Groß/Klein",
    include_numbers: "Zahlen (0-9)",
    symbols: "Symbole",
    encryption_verified: "Verschlüsselung_Verifiziert",
    misalignment_detected: "Fehlerausrichtung Erkannt",
    continue_to_security: "WEITER_ZUR_SICHERHEIT",
    initialize_profile: "PROFIL_INITIALISIEREN",
    back_to_identity: "Zurück_zur_Identität",
    back_to_terminal: "Zurück_zum_Terminal",
    next_step: "NÄCHSTER_SCHRITT",
    sync_complete: "SYNC_ABGESCHLOSSEN. PROTOKOLL_INITIALISIERT.",
    system_initialization: "SYSTEM_INITIALISIERUNG",
    nutritional_protocol: "ERNÄHRUNGS_PROTOKOLL",
    downloading_neural_assets: "Neuronale_Assets_Werden_Geladen...",
    neural_link_established: "NEURONALE_VERBINDUNG_HERGESTELLT",
    gemini_sync_active: "GEMINI_SYNC_AKTIV",
    initialize_protocol: "PROTOKOLL INITIALISIEREN",
    status_awaiting: "Warte_Auf_Protokoll",
    status_syncing: "Synchronisiere...",
    status_ready: "Bereit_Zum_Einsatz",
    access_protocol: "ZUGANGS_PROTOKOLL",
    access_key: "Zugangs_Schlüssel",
    forgot_password: "Passwort Vergessen?",
    authorize: "AUTORISIEREN",
    create_account_link: "NEUER_BENUTZER? KONTO_ERSTELLEN",
    authenticating: "Authentifiziere...",
    verifying_neural_signature: "ÜBERPRÜFE_NEURONALE_SIGNATUR...",
    biometric_login: "Biometrische Anmeldung",
    invalid_email: "Ungültige E-Mail-Adresse",
    password_too_short: "Passwort zu kurz (min. 8 Zeichen)",
    passwords_mismatch: "Passwörter stimmen nicht überein",
    calibrating_baseline: "KALIBRIERUNG DER BASISLINIE",
    pal_description: "Ihr PAL (Physical Activity Level) ist der Stoffwechselmultiplikator für Ihren Grundumsatz. Wählen Sie denjenigen aus, der Ihrem Tagesablauf entspricht.",
    sedentary: "Sitzend",
    lightly_active: "Leicht Aktiv",
    moderately_active: "Mäßig Aktiv",
    active: "Aktiv",
    very_active: "Sehr Aktiv",
    elite: "Leistungssportler",
    analyzing_metabolic_speed: "SYSTEMSTATUS: ANALYSE_DER_STOFFWECHSELGESCHWINDIGKEIT...",
    target_pal_value: "PAL_ZIELWERT",
    confirm_activities: "Aktivitäten Bestätigen",
    sport_intelligence: "Sport_Intelligenz",
    activity_profiling: "Aktivitätsprofilierung",
    ai_briefing: "KI_BRIEFING: Bestimmte Sportarten lösen EPOC-Effekte (Nachbrennen) aus. Fügen Sie alle wöchentlichen Aktivitäten für eine hochpräzise Stoffwechselfusion hinzu.",
    search_activities: "Aktivitäten Suchen...",
    days_per_week: "Tage pro Woche",
    minutes_per_session: "Minuten pro Sitzung",
    est_weekly_burn: "GES_WÖCH_VERBRENNUNG",
    analyzing_mets: "KI_ENGINE: ANALYSE_KUMULATIVER_METS...",
    biometric_scanner: "Biometrischer Scanner",
    medical_terminal: "Medizinisches Terminal",
    age: "Alter",
    height: "Größe",
    weight: "Gewicht",
    body_fat: "Körperfett",
    system_advice: "Systemhinweis",
    process_data: "Daten Verarbeiten",
    initialize_metabolism: "STOFFWECHSEL_INITIALISIEREN",
    body_fat_advice: "Körperfett % ermöglicht das Tracking der Magermasse. Optional, aber empfohlen.",
    bmi_status: "BMI_STATUS",
    index: "Index",
    yrs: "Jahre",
    sports: {
      "fußball": "Fußball",
      "basketball": "Basketball",
      "tennis": "Tennis",
      "laufen": "Laufen",
      "radfahren": "Radfahren",
      "schwimmen": "Schwimmen",
      "fitnessstudio": "Fitnessstudio / Krafttraining",
      "yoga": "Yoga",
      "crossfit": "Crossfit"
    }
  },
  fr: {
    continue: "Continuer",
    back: "Retour",
    initialize: "Initialiser",
    status: "Statut",
    ok: "OK",
    registration_title: "Enregistrement du Nouveau_Sujet",
    identity_sync: "Sync_Identité",
    security_protocol: "Protocole_Sécurité",
    full_name: "Nom_Complet",
    email_address: "Adresse_Email",
    password: "Mot_de_Passe",
    confirm_password: "Confirmer_Mot_de_Passe",
    security_standard: "Standard_Sécurité",
    min_8_chars: "8+ Caractères",
    mixed_case: "Maj/Min",
    include_numbers: "Chiffres (0-9)",
    symbols: "Symboles",
    encryption_verified: "Chiffrement_Vérifié",
    misalignment_detected: "Désalignement Détecté",
    continue_to_security: "CONTINUER_VERS_SÉCURITÉ",
    initialize_profile: "INITIALISER_PROFIL",
    back_to_identity: "Retour_à_l'Identité",
    back_to_terminal: "Retour_au_Terminal",
    next_step: "ÉTAPE_SUIVANTE",
    sync_complete: "SYNC_TERMINÉE. PROTOCOLE_INITIALISÉ.",
    system_initialization: "INITIALISATION_DU_SYSTÈME",
    nutritional_protocol: "PROTOCOLE_NUTRITIONNEL",
    downloading_neural_assets: "Téléchargement_Des_Ressources_Neuronales...",
    neural_link_established: "LIEN_NEURONAL_ÉTABLI",
    gemini_sync_active: "GEMINI_SYNC_ACTIF",
    initialize_protocol: "INITIALISER PROTOCOLE",
    status_awaiting: "En_Attente_Du_Protocole",
    status_syncing: "Synchronisation...",
    status_ready: "Prêt_À_Déployer",
    access_protocol: "PROTOCOLE_D'ACCÈS",
    access_key: "Clé_D'accès",
    forgot_password: "Mot de Passe Oublié?",
    authorize: "AUTORISER",
    create_account_link: "NOUVEL_UTILISATEUR? CRÉER_UN_COMPTE",
    authenticating: "Authentification...",
    verifying_neural_signature: "VÉRIFICATION_DE_LA_SIGNATURE_NEURONALE...",
    biometric_login: "Connexion Biométrique",
    invalid_email: "Adresse Email Invalide",
    password_too_short: "Mot de passe trop court (min 8 car.)",
    passwords_mismatch: "Les mots de passe ne correspondent pas",
    calibrating_baseline: "CALIBRAGE DE LA LIGNE DE BASE",
    pal_description: "Votre PAL (Physical Activity Level) est le multiplicateur métabolique de votre BMR. Sélectionnez celui qui correspond à votre routine quotidienne.",
    sedentary: "Sédentaire",
    lightly_active: "Légèrement Actif",
    moderately_active: "Modérément Actif",
    active: "Actif",
    very_active: "Très Actif",
    elite: "Athlète d'Élite",
    analyzing_metabolic_speed: "STATUT_SYSTÈME : ANALYSE_VITESSE_MÉTABOLIQUE...",
    target_pal_value: "VALOUR_PAL_CIBLE",
    confirm_activities: "Confirmer les Activités",
    sport_intelligence: "Intelligence_Sportive",
    activity_profiling: "Profilage d'Activité",
    ai_briefing: "BRIEFING_IA : Certains sports déclenchent des effets EPOC (Afterburn). Ajoutez toutes les activités hebdomadaires pour une fusion métabolique de haute précision.",
    search_activities: "Rechercher des Activités...",
    days_per_week: "Jours par semaine",
    minutes_per_session: "Minutes par séance",
    est_weekly_burn: "BRÛLAGE_HEBDO_EST",
    analyzing_mets: "MOTEUR_IA : ANALYSE_DES_METS_CUMULÉS...",
    biometric_scanner: "Scanner Biométrique",
    medical_terminal: "Terminal Médical",
    age: "Âge",
    height: "Taille",
    weight: "Poids",
    body_fat: "Graisse Corporelle",
    system_advice: "Avis du Système",
    process_data: "Traiter les Données",
    initialize_metabolism: "INITIALISER_MÉTABOLISME",
    body_fat_advice: "Le % de graisse corporelle permet le suivi de la masse maigre. Optionnel mais recommandé.",
    bmi_status: "STATUT_IMC",
    index: "Indice",
    yrs: "ans",
    sports: {
      "football": "Football",
      "basketball": "Basketball",
      "tennis": "Tennis",
      "course": "Course à pied",
      "cyclisme": "Cyclisme",
      "natation": "Natation",
      "gym": "Gym / Musculation",
      "yoga": "Yoga",
      "crossfit": "Crossfit"
    }
  },
  it: {
    continue: "Continua",
    back: "Indietro",
    initialize: "Inizializza",
    status: "Stato",
    ok: "OK",
    registration_title: "Registrazione Nuovo_Soggetto",
    identity_sync: "Sync_Identità",
    security_protocol: "Protocollo_Sicurezza",
    full_name: "Nome_Completo",
    email_address: "Indirizzo_Email",
    password: "Password_Accesso",
    confirm_password: "Conferma_Password",
    security_standard: "Standard_Sicurezza",
    min_8_chars: "8+ Caratteri",
    mixed_case: "Maiusc/Minusc",
    include_numbers: "Numeri (0-9)",
    symbols: "Simboli",
    encryption_verified: "Crittografia_Verificata",
    misalignment_detected: "Disallineamento Rilevato",
    continue_to_security: "CONTINUA_VERSO_SICUREZZA",
    initialize_profile: "INIZIALIZZA_PROFILO",
    back_to_identity: "Torna_all'Identità",
    back_to_terminal: "Torna_al_Terminal",
    next_step: "PROSSIMO_PASSO",
    sync_complete: "SYNC_COMPLETATO. PROTOCOLLO_INIZIALIZZATO.",
    system_initialization: "INIZIALIZZAZIONE_SISTEMA",
    nutritional_protocol: "PROTOCOLLO_NUTRIZIONALE",
    downloading_neural_assets: "Download_Risorse_Neurali...",
    neural_link_established: "COLLEGAMENTO_NEURALE_STABILITO",
    gemini_sync_active: "GEMINI_SYNC_ATTIVO",
    initialize_protocol: "INIZIALIZZA PROTOCOLLO",
    status_awaiting: "In_Attesa_Del_Protocollo",
    status_syncing: "Sincronizzazione...",
    status_ready: "Pronto_Al_Rilascio",
    access_protocol: "PROTOCOLLO_DI_ACCESSO",
    access_key: "Chiave_Di_Accesso",
    forgot_password: "Password Dimenticata?",
    authorize: "AUTORIZZA",
    create_account_link: "NUOVO_UTENTE? CREA_ACCOUNT",
    authenticating: "Autenticazione...",
    verifying_neural_signature: "VERIFICA_FIRMA_NEURALE...",
    biometric_login: "Accesso Biometrico",
    invalid_email: "Indirizzo Email non Valido",
    password_too_short: "Password troppo corta (min 8 car.)",
    passwords_mismatch: "Le password non corrispondono",
    calibrating_baseline: "CALIBRAZIONE LINEA DI BASE",
    pal_description: "Il tuo PAL (Livello di Attività Fisica) è il moltiplicatore metabolico per il tuo BMR. Seleziona quello che corrisponde alla tua routine quotidiana.",
    sedentary: "Sedentario",
    lightly_active: "Leggermente Attivo",
    moderately_active: "Moderatamente Attivo",
    active: "Attivo",
    very_active: "Molto Attivo",
    elite: "Atleta d'Elite",
    analyzing_metabolic_speed: "STATO_SISTEMA: ANALISI_VELOCITÀ_METABOLICA...",
    target_pal_value: "VALORE_PAL_OBIETTIVO",
    confirm_activities: "Conferma Attività",
    sport_intelligence: "Intelligenza_Sportiva",
    activity_profiling: "Profilazione Attività",
    ai_briefing: "BRIEFING_IA: Sport specifici innescano effetti EPOC (Afterburn). Aggiungi tutte le attività settimanali per una fusione metabolica ad alta precisione.",
    search_activities: "Cerca Attività...",
    days_per_week: "Giorni a settimana",
    minutes_per_session: "Minuti per sessione",
    est_weekly_burn: "BRUCIATE_SETT_EST",
    analyzing_mets: "MOTORE_IA: ANALISI_METS_CUMULATIVI...",
    biometric_scanner: "Scanner Biometrico",
    medical_terminal: "Terminale Medico",
    age: "Età",
    height: "Altezza",
    weight: "Peso",
    body_fat: "Grasso Corporeo",
    system_advice: "Avviso di Sistema",
    process_data: "Elabora Dati",
    initialize_metabolism: "INIZIALIZZA_METABOLISMO",
    body_fat_advice: "La % di grasso corporeo consente il monitoraggio della massa magra. Opzionale ma consigliato.",
    bmi_status: "STATO_IMC",
    index: "Indice",
    yrs: "anni",
    sports: {
      "calcio": "Calcio",
      "basket": "Basket",
      "tennis": "Tennis",
      "corsa": "Corsa",
      "ciclismo": "Ciclismo",
      "nuoto": "Nuoto",
      "palestra": "Palestra / Pesistica",
      "yoga": "Yoga",
      "crossfit": "Crossfit"
    }
  },
  ru: {
    continue: "Продолжить",
    back: "Назад",
    initialize: "Инициализировать",
    status: "Статус",
    ok: "OK",
    registration_title: "Регистрация Нового_Субъекта",
    identity_sync: "Синхронизация_Личности",
    security_protocol: "Протокол_Безопасности",
    full_name: "Полное_Имя",
    email_address: "Электронная_Почта",
    password: "Пароль_Доступа",
    confirm_password: "Подтверждение_Пароля",
    security_standard: "Стандарт_Безопасности",
    min_8_chars: "8+ Символов",
    mixed_case: "Разный_Регистр",
    include_numbers: "Цифры (0-9)",
    symbols: "Символы",
    encryption_verified: "Шифрование_Проверено",
    misalignment_detected: "Обнаружено Несоответствие",
    continue_to_security: "ПЕРЕЙТИ_К_БЕЗОПАСНОСТИ",
    initialize_profile: "ИНИЦИАЛИЗИРОВАТЬ_ПРОФИЛЬ",
    back_to_identity: "Вернуться_к_Личности",
    back_to_terminal: "Вернуться_в_Терминал",
    next_step: "СЛЕДУЮЩИЙ_ШАГ",
    sync_complete: "СИНХРОНИЗАЦИЯ_ЗАВЕРШЕНА. ПРОТОКОЛ_ИНИЦИАЛИЗИРОВАН.",
    system_initialization: "ИНИЦИАЛИЗАЦИЯ_СИСТЕМЫ",
    nutritional_protocol: "ПИТАТЕЛЬНЫЙ_ПРОТОКОЛ",
    downloading_neural_assets: "Загрузка_Нейронных_Данных...",
    neural_link_established: "НЕЙРОННАЯ_СВЯЗЬ_УСТАНОВЛЕНА",
    gemini_sync_active: "GEMINI_SYNC_АКТИВЕН",
    initialize_protocol: "ИНИЦИАЛИЗИРОВАТЬ ПРОТОКОЛ",
    status_awaiting: "Ожидание_Протокола",
    status_syncing: "Синхронизация...",
    status_ready: "Готов_К_Развертыванию",
    access_protocol: "ПРОТОКОЛ_ДОСТУПА",
    access_key: "Ключ_Доступа",
    forgot_password: "Забыли Пароль?",
    authorize: "АВТОРИЗОВАТЬ",
    create_account_link: "НОВЫЙ_ПОЛЬЗОВАТЕЛЬ? СОЗДАТЬ_АККАУНТ",
    authenticating: "Аутентификация...",
    verifying_neural_signature: "ПРОВЕРКА_НЕЙРОННОЙ_ПОДПИСИ...",
    biometric_login: "Биометрический Вход",
    invalid_email: "Неверный адрес электронной почты",
    password_too_short: "Пароль слишком короткий (мин. 8 симв.)",
    passwords_mismatch: "Пароли не совпадают",
    calibrating_baseline: "КАЛИБРОВКА БАЗОВЫХ ПОКАЗАТЕЛЕЙ",
    pal_description: "Ваш PAL (уровень физической активности) — это метаболический множитель для вашего BMR. Выберите тот, который соответствует вашему распорядку дня.",
    sedentary: "Сидячий",
    lightly_active: "Малоактивный",
    moderately_active: "Умеренно активный",
    active: "Активный",
    very_active: "Очень активный",
    elite: "Элитный спортсмен",
    analyzing_metabolic_speed: "СТАТУС_СИСТЕМЫ: АНАЛИЗ_СКОРОСТИ_МЕТАБОЛИЗМА...",
    target_pal_value: "ЦЕЛЕВОЕ_ЗНАЧЕНИЕ_PAL",
    confirm_activities: "Подтвердить Активность",
    sport_intelligence: "Спортивный_Интеллект",
    activity_profiling: "Профилирование Активности",
    ai_briefing: "ИНСТРУКТАЖ_ИИ: Определенные виды спорта вызывают эффект EPOC (дожигание). Добавьте все еженедельные занятия для высокоточного метаболического синтеза.",
    search_activities: "Поиск активности...",
    days_per_week: "Дней в неделю",
    minutes_per_session: "Минут за сессию",
    est_weekly_burn: "РАСХОД_В_НЕДЕЛЮ_ЭСТ",
    analyzing_mets: "ДВИЖОК_ИИ: АНАЛИЗ_СУММАРНЫХ_METS...",
    biometric_scanner: "Биометрический Сканер",
    medical_terminal: "Медицинский Терминал",
    age: "Возраст",
    height: "Рост",
    weight: "Вес",
    body_fat: "Жир в Организме",
    system_advice: "Системное Уведомление",
    process_data: "Обработать Данные",
    initialize_metabolism: "ИНИЦИАЛИЗИРОВАТЬ_МЕТАБОЛИЗМ",
    body_fat_advice: "% жира в организме позволяет отслеживать сухую массу. Необязательно, но рекомендуется.",
    bmi_status: "СТАТУС_ИМТ",
    index: "Индекс",
    yrs: "лет",
    sports: {
      "футбол": "Футбол",
      "баскетбол": "Баскетбол",
      "теннис": "Теннис",
      "бег": "Бег",
      "велоспорт": "Велоспорт",
      "плавание": "Плавание",
      "зал": "Зал / Тяжелая атлетика",
      "йога": "Йога",
      "кроссфит": "Кроссфит"
    }
  }
};

class LocalizationService {
  private currentLang: LanguageCode = 'en';
  private storageKey = 'nutrisync_global_lang';

  constructor() {
    const saved = localStorage.getItem(this.storageKey);
    if (saved && this.isValidLang(saved)) {
      this.currentLang = saved as LanguageCode;
    }
  }

  private isValidLang(lang: string): lang is LanguageCode {
    return ['en', 'es', 'pt', 'de', 'fr', 'it', 'ru'].includes(lang);
  }

  public setLanguage(lang: string) {
    const code = this.mapToCode(lang);
    if (this.isValidLang(code)) {
      this.currentLang = code;
      localStorage.setItem(this.storageKey, code);
    } else {
      console.error(`LOCALIZATION_ERROR: Invalid language code ${lang}`);
    }
  }

  private mapToCode(lang: string): string {
    const mapping: Record<string, string> = {
      'English': 'en',
      'Español': 'es',
      'Português': 'pt',
      'Deutsch': 'de',
      'Français': 'fr',
      'Italiano': 'it',
      'Русский': 'ru'
    };
    return mapping[lang] || lang.toLowerCase();
  }

  public getLanguage(): LanguageCode {
    return this.currentLang;
  }

  public t(key: keyof TranslationDict): any {
    const dict = translations[this.currentLang];
    if (dict && dict[key]) {
      return dict[key];
    }
    
    console.warn(`LOCALIZATION_ERROR: Missing translation for key "${key}" in language "${this.currentLang}". Falling back to English.`);
    return translations['en'][key];
  }

  public getSports(): Record<string, string> {
    return translations[this.currentLang].sports;
  }
}

export const l10n = new LocalizationService();
