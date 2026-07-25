import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Download, TrendingUp, ShoppingBag, Users, DollarSign, ArrowUpRight } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Card, { CardBody } from '../ui/Card';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { fetchReports } from '../../services/reportApi';

const iconMap = { DollarSign, ShoppingBag, Users, TrendingUp };

const Report = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const result = await fetchReports();
        setData(result);
      } catch {
        /* keep null */
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const downloadPDF = () => {
    setGenerating(true);
    
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      
      // Header with gradient effect (simulated with color)
      doc.setFillColor(139, 92, 246); // brand-500
      doc.rect(0, 0, pageWidth, 40, 'F');
      
      // Title
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(28);
      doc.setFont(undefined, 'bold');
      doc.text('Merkato Sales Report', 20, 25);
      
      // Date
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      const reportDate = new Date().toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
      doc.text(`Generated: ${reportDate}`, 20, 32);
      
      // Reset text color
      doc.setTextColor(0, 0, 0);
      
      let yPos = 55;
      
      // Metrics Summary Section
      doc.setFontSize(16);
      doc.setFont(undefined, 'bold');
      doc.text('Key Performance Metrics', 20, yPos);
      yPos += 10;
      
      // Metrics table
      const metricsData = (data?.metrics || []).map(m => [
        m.title,
        `${m.value} ETB`,
        m.change
      ]);
      
      autoTable(doc, {
        startY: yPos,
        head: [['Metric', 'Value', 'Change']],
        body: metricsData,
        theme: 'grid',
        headStyles: {
          fillColor: [139, 92, 246],
          textColor: 255,
          fontStyle: 'bold',
          fontSize: 11
        },
        styles: {
          fontSize: 10,
          cellPadding: 5
        },
        columnStyles: {
          0: { cellWidth: 80 },
          1: { cellWidth: 60, halign: 'right' },
          2: { cellWidth: 40, halign: 'center' }
        }
      });
      
      yPos = doc.lastAutoTable.finalY + 15;
      
      // Sales Performance Section
      doc.setFontSize(16);
      doc.setFont(undefined, 'bold');
      doc.text('Sales Performance (Last 14 Days)', 20, yPos);
      yPos += 10;
      
      const salesData = data?.salesData || [22, 28, 18, 32, 25, 38, 42, 35, 48, 45, 52, 60, 55, 68];
      const salesTableData = salesData.map((value, index) => [
        `Day ${index + 1}`,
        `${value}k ETB`
      ]);
      
      // Split into two columns for better layout
      const midPoint = Math.ceil(salesTableData.length / 2);
      const leftColumn = salesTableData.slice(0, midPoint);
      const rightColumn = salesTableData.slice(midPoint);
      
      const combinedSalesData = leftColumn.map((left, index) => {
        const right = rightColumn[index] || ['', ''];
        return [...left, ...right];
      });
      
      autoTable(doc, {
        startY: yPos,
        head: [['Day', 'Sales', 'Day', 'Sales']],
        body: combinedSalesData,
        theme: 'striped',
        headStyles: {
          fillColor: [139, 92, 246],
          textColor: 255,
          fontStyle: 'bold',
          fontSize: 10
        },
        styles: {
          fontSize: 9,
          cellPadding: 4
        },
        columnStyles: {
          0: { cellWidth: 35 },
          1: { cellWidth: 40, halign: 'right' },
          2: { cellWidth: 35 },
          3: { cellWidth: 40, halign: 'right' }
        }
      });
      
      yPos = doc.lastAutoTable.finalY + 15;
      
      // Check if we need a new page
      if (yPos > pageHeight - 60) {
        doc.addPage();
        yPos = 20;
      }
      
      // Top Categories Section
      doc.setFontSize(16);
      doc.setFont(undefined, 'bold');
      doc.text('Top Performing Categories', 20, yPos);
      yPos += 10;
      
      const topCategories = data?.topCategories || [
        { name: 'Electronics', value: 58 },
        { name: 'Fashion', value: 24 },
        { name: 'Home', value: 18 },
      ];
      
      const categoriesData = topCategories.map(c => [
        c.name,
        `${c.value}%`,
        '█'.repeat(Math.floor(c.value / 5)) // Simple bar chart
      ]);
      
      autoTable(doc, {
        startY: yPos,
        head: [['Category', 'Percentage', 'Distribution']],
        body: categoriesData,
        theme: 'grid',
        headStyles: {
          fillColor: [139, 92, 246],
          textColor: 255,
          fontStyle: 'bold',
          fontSize: 11
        },
        styles: {
          fontSize: 10,
          cellPadding: 5
        },
        columnStyles: {
          0: { cellWidth: 60 },
          1: { cellWidth: 40, halign: 'center' },
          2: { cellWidth: 80, fontStyle: 'bold', textColor: [139, 92, 246] }
        }
      });
      
      // Footer
      const finalY = doc.lastAutoTable.finalY || yPos;
      if (finalY < pageHeight - 30) {
        doc.setFontSize(8);
        doc.setTextColor(128, 128, 128);
        doc.text(
          '© Merkato E-Commerce Platform - Confidential Report',
          pageWidth / 2,
          pageHeight - 15,
          { align: 'center' }
        );
      }
      
      // Save the PDF
      doc.save(`merkato-report-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('PDF generation error:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 bg-bg min-h-screen flex items-center justify-center">
        <p className="text-ink-500 font-semibold">Loading reports...</p>
      </div>
    );
  }

  const metrics = data?.metrics || [];
  const salesData = data?.salesData || [22, 28, 18, 32, 25, 38, 42, 35, 48, 45, 52, 60, 55, 68];
  const topCategories = data?.topCategories || [
    { name: 'Electronics', value: 58 },
    { name: 'Fashion', value: 24 },
    { name: 'Home', value: 18 },
  ];
  const max = Math.max(...salesData, 1);

  return (
    <div className="p-8 bg-bg min-h-screen">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap justify-between items-end gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600 mb-2">Analytics</p>
          <h1 className="text-5xl font-black tracking-tighter">Reports</h1>
        </div>
        <Button icon={Download} onClick={downloadPDF} disabled={generating}>
          {generating ? 'Generating...' : 'Download PDF'}
        </Button>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {metrics.map((m, i) => {
          const Icon = iconMap[m.icon] || DollarSign;
          return (
            <motion.div
              key={m.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Card hover>
                <CardBody>
                  <div className="flex items-start justify-between mb-3">
                    <div className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${m.color} flex items-center justify-center text-white shadow-glow`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge variant="success" size="sm">
                      <span className="flex items-center gap-0.5">
                        <ArrowUpRight className="h-3 w-3" /> {m.change}
                      </span>
                    </Badge>
                  </div>
                  <p className="text-sm text-ink-500 font-semibold">{m.title}</p>
                  <p className="text-3xl font-black mt-1">
                    {m.value} <span className="text-sm font-semibold text-ink-500">ETB</span>
                  </p>
                </CardBody>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <Card>
            <div className="p-6 pb-3 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black tracking-tight">Sales performance</h2>
                <p className="text-sm text-ink-500">Last 14 days</p>
              </div>
              <Badge variant="success" size="md">+24.5%</Badge>
            </div>
            <CardBody>
              <div className="flex items-end gap-2 h-64">
                {salesData.map((v, i) => (
                  <motion.div
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${(v / max) * 100}%` }}
                    transition={{ delay: i * 0.04, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="flex-1 rounded-t-lg bg-gradient-to-t from-brand-500 to-accent-500 min-h-[4px] hover:from-brand-600 hover:to-pink-500 transition-colors relative group"
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded bg-ink-900 text-white text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      {v}k ETB
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>

        <Card>
          <CardBody>
            <h3 className="font-bold text-lg mb-4">Top categories</h3>
            <div className="space-y-4">
              {topCategories.map((c, i) => (
                <div key={c.name}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-semibold">{c.name}</span>
                    <span className="text-ink-500">{c.value}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-ink-100 dark:bg-ink-800 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${c.value}%` }}
                      transition={{ delay: 0.2 + i * 0.1, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                      className={`h-full rounded-full ${i === 0 ? 'bg-gradient-to-r from-brand-500 to-pink-500' : i === 1 ? 'bg-gradient-to-r from-accent-500 to-brand-500' : 'bg-gradient-to-r from-emerald-500 to-accent-500'}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default Report;
