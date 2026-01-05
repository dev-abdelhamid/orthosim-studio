import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  ar: {
    translation: {
      // App Title
      appTitle: 'منصة أبحاث تقويم الأسنان',
      appSubtitle: 'نموذج ثلاثي الأبعاد متقدم للتخطيط والمحاكاة العلاجية',

      // Navigation
      nav: {
        home: 'الرئيسية',
        model: 'النموذج',
        treatments: 'العلاجات',
        reports: 'التقارير',
        settings: 'الإعدادات',
      },

      // Sidebar Tools
      tools: {
        title: 'الأدوات',
        select: 'تحديد',
        move: 'تحريك',
        rotate: 'تدوير',
        scale: 'تغيير الحجم',
        measure: 'قياس',
      },

      // Tooth Operations
      tooth: {
        title: 'العمليات على الأسنان',
        extraction: 'خلع السن',
        rotation: 'تدوير',
        intrusion: 'غرس',
        extrusion: 'بزوغ',
        retraction: 'سحب',
        protraction: 'دفع',
        tipping: 'ميلان',
        torque: 'عزم الدوران',
      },

      // Orthodontics
      orthodontics: {
        title: 'تقويم الأسنان',
        clearAligners: 'التقويم الشفاف',
        fixedBraces: 'التقويم الثابت',
        attachments: 'الملحقات',
        brackets: 'الحاصرات',
        tubes: 'الأنابيب',
        archwire: 'القوس السلكي',
      },

      // Treatment Stages
      stages: {
        title: 'مراحل العلاج',
        initial: 'الوضع الأولي',
        current: 'المرحلة الحالية',
        final: 'الوضع النهائي',
        addStage: 'إضافة مرحلة',
        deleteStage: 'حذف المرحلة',
        saveStage: 'حفظ المرحلة',
      },

      // Forces & Simulation
      simulation: {
        title: 'المحاكاة والقوى',
        force: 'القوة',
        forceUnit: 'نيوتن',
        stress: 'الإجهاد',
        strain: 'الانفعال',
        displacement: 'الإزاحة',
        apply: 'تطبيق',
        reset: 'إعادة تعيين',
        simulate: 'محاكاة',
      },

      // File Operations
      files: {
        title: 'الملفات',
        import: 'استيراد',
        export: 'تصدير',
        importSTL: 'استيراد STL',
        importPLY: 'استيراد PLY',
        exportSTL: 'تصدير STL',
        exportReport: 'تصدير التقرير',
        uploadScan: 'رفع المسح الداخلي',
      },

      // View Controls
      view: {
        title: 'التحكم بالعرض',
        front: 'أمامي',
        back: 'خلفي',
        left: 'يسار',
        right: 'يمين',
        top: 'علوي',
        bottom: 'سفلي',
        maxillary: 'الفك العلوي',
        mandibular: 'الفك السفلي',
        both: 'كلا الفكين',
        resetView: 'إعادة تعيين العرض',
        zoomIn: 'تكبير',
        zoomOut: 'تصغير',
      },

      // Arches
      arches: {
        maxillary: 'الفك العلوي',
        mandibular: 'الفك السفلي',
      },

      // Teeth Names
      teeth: {
        centralIncisor: 'القاطعة المركزية',
        lateralIncisor: 'القاطعة الجانبية',
        canine: 'الناب',
        firstPremolar: 'الضاحك الأول',
        secondPremolar: 'الضاحك الثاني',
        firstMolar: 'الضرس الأول',
        secondMolar: 'الضرس الثاني',
        thirdMolar: 'ضرس العقل',
      },

      // Actions
      actions: {
        save: 'حفظ',
        cancel: 'إلغاء',
        delete: 'حذف',
        edit: 'تعديل',
        add: 'إضافة',
        confirm: 'تأكيد',
        undo: 'تراجع',
        redo: 'إعادة',
        apply: 'تطبيق',
        close: 'إغلاق',
      },

      // Status Messages
      status: {
        loading: 'جاري التحميل...',
        saving: 'جاري الحفظ...',
        saved: 'تم الحفظ',
        error: 'حدث خطأ',
        success: 'تمت العملية بنجاح',
      },

      // Tooltips
      tooltips: {
        selectTooth: 'انقر لتحديد السن',
        dragToMove: 'اسحب لتحريك',
        scrollToZoom: 'مرر للتكبير/التصغير',
        rightClickToRotate: 'انقر بزر الفأرة الأيمن للتدوير',
      },

      // Info Panel
      info: {
        selectedTooth: 'السن المحدد',
        position: 'الموضع',
        rotation: 'الدوران',
        noSelection: 'لم يتم تحديد سن',
      },

      // Attachment Library
      attachments: {
        title: 'مكتبة الملحقات',
        rectangular: 'مستطيل',
        ellipsoid: 'بيضاوي',
        beveled: 'مشطوف',
        horizontal: 'أفقي',
        vertical: 'عمودي',
        rotationControl: 'تحكم بالدوران',
        rootControl: 'تحكم بالجذر',
      },

      // Brackets Library
      brackets: {
        title: 'مكتبة الحاصرات',
        standard: 'قياسي',
        selfLigating: 'ذاتي الربط',
        ceramic: 'سيراميك',
        metal: 'معدني',
      },

      // Reports
      reports: {
        title: 'التقارير',
        treatmentPlan: 'خطة العلاج',
        forceAnalysis: 'تحليل القوى',
        movementReport: 'تقرير الحركات',
        comparison: 'المقارنة',
      },

      // Welcome
      welcome: {
        title: 'مرحباً بك في منصة أبحاث تقويم الأسنان',
        subtitle: 'ابدأ بتحميل نموذج أو إنشاء نموذج جديد',
        newModel: 'نموذج جديد',
        loadModel: 'تحميل نموذج',
      },
    },
  },
  en: {
    translation: {
      appTitle: 'Orthodontic Research Platform',
      appSubtitle: 'Advanced 3D Model for Treatment Planning and Simulation',

      nav: {
        home: 'Home',
        model: 'Model',
        treatments: 'Treatments',
        reports: 'Reports',
        settings: 'Settings',
      },

      tools: {
        title: 'Tools',
        select: 'Select',
        move: 'Move',
        rotate: 'Rotate',
        scale: 'Scale',
        measure: 'Measure',
      },

      tooth: {
        title: 'Tooth Operations',
        extraction: 'Extraction',
        rotation: 'Rotation',
        intrusion: 'Intrusion',
        extrusion: 'Extrusion',
        retraction: 'Retraction',
        protraction: 'Protraction',
        tipping: 'Tipping',
        torque: 'Torque',
      },

      orthodontics: {
        title: 'Orthodontics',
        clearAligners: 'Clear Aligners',
        fixedBraces: 'Fixed Braces',
        attachments: 'Attachments',
        brackets: 'Brackets',
        tubes: 'Tubes',
        archwire: 'Archwire',
      },

      stages: {
        title: 'Treatment Stages',
        initial: 'Initial',
        current: 'Current Stage',
        final: 'Final',
        addStage: 'Add Stage',
        deleteStage: 'Delete Stage',
        saveStage: 'Save Stage',
      },

      simulation: {
        title: 'Simulation & Forces',
        force: 'Force',
        forceUnit: 'N',
        stress: 'Stress',
        strain: 'Strain',
        displacement: 'Displacement',
        apply: 'Apply',
        reset: 'Reset',
        simulate: 'Simulate',
      },

      files: {
        title: 'Files',
        import: 'Import',
        export: 'Export',
        importSTL: 'Import STL',
        importPLY: 'Import PLY',
        exportSTL: 'Export STL',
        exportReport: 'Export Report',
        uploadScan: 'Upload Intraoral Scan',
      },

      view: {
        title: 'View Controls',
        front: 'Front',
        back: 'Back',
        left: 'Left',
        right: 'Right',
        top: 'Top',
        bottom: 'Bottom',
        maxillary: 'Maxillary',
        mandibular: 'Mandibular',
        both: 'Both Arches',
        resetView: 'Reset View',
        zoomIn: 'Zoom In',
        zoomOut: 'Zoom Out',
      },

      arches: {
        maxillary: 'Maxillary Arch',
        mandibular: 'Mandibular Arch',
      },

      teeth: {
        centralIncisor: 'Central Incisor',
        lateralIncisor: 'Lateral Incisor',
        canine: 'Canine',
        firstPremolar: 'First Premolar',
        secondPremolar: 'Second Premolar',
        firstMolar: 'First Molar',
        secondMolar: 'Second Molar',
        thirdMolar: 'Third Molar',
      },

      actions: {
        save: 'Save',
        cancel: 'Cancel',
        delete: 'Delete',
        edit: 'Edit',
        add: 'Add',
        confirm: 'Confirm',
        undo: 'Undo',
        redo: 'Redo',
        apply: 'Apply',
        close: 'Close',
      },

      status: {
        loading: 'Loading...',
        saving: 'Saving...',
        saved: 'Saved',
        error: 'Error occurred',
        success: 'Operation successful',
      },

      tooltips: {
        selectTooth: 'Click to select tooth',
        dragToMove: 'Drag to move',
        scrollToZoom: 'Scroll to zoom',
        rightClickToRotate: 'Right-click to rotate',
      },

      info: {
        selectedTooth: 'Selected Tooth',
        position: 'Position',
        rotation: 'Rotation',
        noSelection: 'No tooth selected',
      },

      attachments: {
        title: 'Attachment Library',
        rectangular: 'Rectangular',
        ellipsoid: 'Ellipsoid',
        beveled: 'Beveled',
        horizontal: 'Horizontal',
        vertical: 'Vertical',
        rotationControl: 'Rotation Control',
        rootControl: 'Root Control',
      },

      brackets: {
        title: 'Bracket Library',
        standard: 'Standard',
        selfLigating: 'Self-Ligating',
        ceramic: 'Ceramic',
        metal: 'Metal',
      },

      reports: {
        title: 'Reports',
        treatmentPlan: 'Treatment Plan',
        forceAnalysis: 'Force Analysis',
        movementReport: 'Movement Report',
        comparison: 'Comparison',
      },

      welcome: {
        title: 'Welcome to Orthodontic Research Platform',
        subtitle: 'Start by loading a model or creating a new one',
        newModel: 'New Model',
        loadModel: 'Load Model',
      },
    },
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'ar',
    lng: 'ar', // Default to Arabic
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  });

export default i18n;
