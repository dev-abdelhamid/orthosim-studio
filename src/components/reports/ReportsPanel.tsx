import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  FileText,
  Activity,
  BarChart3,
  GitCompare,
  Download,
  Printer,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ReportType {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}

interface ReportsPanelProps {
  onGenerateReport: (type: string) => void;
}

const ReportsPanel: React.FC<ReportsPanelProps> = ({ onGenerateReport }) => {
  const { t } = useTranslation();

  const reports: ReportType[] = [
    {
      id: 'treatmentPlan',
      icon: <FileText size={20} />,
      title: t('reports.treatmentPlan'),
      description: 'تقرير شامل لخطة العلاج مع المراحل والحركات',
    },
    {
      id: 'forceAnalysis',
      icon: <Activity size={20} />,
      title: t('reports.forceAnalysis'),
      description: 'تحليل القوى والإجهادات على كل سن',
    },
    {
      id: 'movementReport',
      icon: <BarChart3 size={20} />,
      title: t('reports.movementReport'),
      description: 'تقرير تفصيلي للحركات والإزاحات',
    },
    {
      id: 'comparison',
      icon: <GitCompare size={20} />,
      title: t('reports.comparison'),
      description: 'مقارنة بين الوضع الأولي والنهائي',
    },
  ];

  return (
    <div className="panel-medical p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <FileText size={18} className="text-primary" />
          {t('reports.title')}
        </h3>
      </div>

      <div className="space-y-3">
        {reports.map((report, index) => (
          <motion.div
            key={report.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="p-4 rounded-lg border border-border bg-card hover:bg-secondary/30 transition-colors"
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                {report.icon}
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-foreground">
                  {report.title}
                </h4>
                <p className="text-xs text-muted-foreground mt-1">
                  {report.description}
                </p>
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onGenerateReport(report.id)}
                className="flex-1"
              >
                <Download size={14} className="ml-2" />
                تحميل
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="px-3"
              >
                <Printer size={14} />
              </Button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default ReportsPanel;
