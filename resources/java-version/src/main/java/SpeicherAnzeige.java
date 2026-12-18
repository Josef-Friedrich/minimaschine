import MODEL.AssemblerBefehle;
import MODEL.SpeicherBeobachter;
import MODEL.SpeicherLesen;
import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Component;
import java.awt.Dimension;
import java.awt.Font;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import javax.swing.JCheckBoxMenuItem;
import javax.swing.JFrame;
import javax.swing.JMenu;
import javax.swing.JMenuItem;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JTable;
import javax.swing.KeyStroke;
import javax.swing.table.AbstractTableModel;
import javax.swing.table.DefaultTableCellRenderer;
import javax.swing.table.TableModel;

class SpeicherAnzeige extends Anzeige implements SpeicherBeobachter {
   private JScrollPane scroll;
   private TableModel dataModel;
   private JTable table;
   private JTable tableGross;
   private JScrollPane scrollpane;
   private JScrollPane scrollpaneGross;
   private int geändert = -1;
   private boolean editierbar = false;
   private JCheckBoxMenuItem editItem;
   private JCheckBoxMenuItem hexaItem;
   private JCheckBoxMenuItem opcodeItem;
   private JCheckBoxMenuItem ganzzahlItem;
   private JCheckBoxMenuItem natzahlItem;
   private Darstellungsart darstellung = Darstellungsart.ganzeZahl;
   private JPanel content;

   SpeicherAnzeige(KontrolleurInterface var1) {
      super(var1);
   }

   @Override
   protected void OberflächeAufbauen() {
      this.fenster = new JFrame("Speicheranzeige");
      this.fenster.setJMenuBar(this.menüZeile);
      this.content = (JPanel)this.fenster.getContentPane();
      this.content.setLayout(new BorderLayout());
      this.dataModel = new AbstractTableModel() {
         @Override
         public String getColumnName(int var1) {
            return var1 == 0 ? "" : var1 - 1 + "";
         }

         @Override
         public int getColumnCount() {
            return 11;
         }

         @Override
         public int getRowCount() {
            return 6555;
         }

         @Override
         public Object getValueAt(int var1, int var2) {
            if (var2 == 0) {
               return var1 * 10;
            }

            int var3 = var1 * 10 + (var2 - 1);
            if (var3 < 65536) {
               if (SpeicherAnzeige.this.darstellung == Darstellungsart.opcode && var2 % 2 != 0) {
                  int var8 = SpeicherLesen.WortOhneVorzeichenGeben(var3);
                  int var6 = var8 / 256;
                  String var7 = AssemblerBefehle.AssemblerbefehleGeben().MnemonicGeben(var8 % 256);
                  if (var6 == 2) {
                     var7 = var7 + "I";
                  } else if (var6 == 3) {
                     var7 = var7 + " @";
                  }

                  return var7;
               } else if (SpeicherAnzeige.this.darstellung == Darstellungsart.hexadezimal) {
                  String var4 = "0000" + Integer.toHexString(SpeicherLesen.WortOhneVorzeichenGeben(var3)).toUpperCase();
                  return var4.substring(var4.length() - 4);
               } else {
                  return SpeicherAnzeige.this.darstellung == Darstellungsart.natürlicheZahl
                     ? SpeicherLesen.WortOhneVorzeichenGeben(var3)
                     : SpeicherLesen.WortMitVorzeichenGeben(var3);
               }
            } else {
               return "";
            }
         }

         @Override
         public boolean isCellEditable(int var1, int var2) {
            return SpeicherAnzeige.this.editierbar && var2 != 0;
         }

         @Override
         public void setValueAt(Object var1, int var2, int var3) {
            if (var1 instanceof String) {
               try {
                  String var5 = (String)var1;
                  int var4;
                  if (SpeicherAnzeige.this.darstellung == Darstellungsart.hexadezimal) {
                     if (var5.startsWith("0x")) {
                        var5 = var5.substring(2);
                     }

                     var4 = Integer.parseInt(var5, 16);
                  } else {
                     var4 = Integer.parseInt(var5);
                  }

                  if (-32768 <= var4 && var4 <= 65535) {
                     SpeicherAnzeige.this.geändert = -1;
                     SpeicherLesen.WortSetzen(var2 * 10 + (var3 - 1), var4);
                     SpeicherAnzeige.this.geändert = -1;
                  }
               } catch (Exception var6) {
               }
            }
         }
      };
      this.table = new JTable(this.dataModel);

      for (int var1 = 0; var1 < 11; var1++) {
         this.table.getColumnModel().getColumn(var1).setPreferredWidth(50);
      }

      this.table.setDefaultRenderer(Object.class, new DefaultTableCellRenderer() {
         private Font f = null;
         private Font fbold = null;

         @Override
         public Component getTableCellRendererComponent(JTable var1, Object var2, boolean var3, boolean var4, int var5, int var6) {
            Component var7 = super.getTableCellRendererComponent(var1, var2, var3, var4, var5, var6);
            if (this.f == null) {
               this.f = var7.getFont();
               this.fbold = this.f.deriveFont(1);
            }

            if (var6 == 0) {
               var7.setBackground(Color.gray);
               var7.setFont(this.fbold);
            } else {
               var7.setBackground(Color.lightGray);
               var7.setFont(this.f);
               if (var5 * 10 + (var6 - 1) == SpeicherAnzeige.this.geändert) {
                  var7.setForeground(Color.red);
               } else {
                  var7.setForeground(Color.black);
               }
            }

            return var7;
         }
      });
      this.table.getTableHeader().setFont(this.table.getTableHeader().getFont().deriveFont(1));
      this.scrollpane = new JScrollPane(this.table);
      this.tableGross = new JTable(this.dataModel);
      this.tableGross.setRowHeight(30);

      for (int var2 = 0; var2 < 11; var2++) {
         this.tableGross.getColumnModel().getColumn(var2).setPreferredWidth(100);
      }

      this.tableGross.setDefaultRenderer(Object.class, new DefaultTableCellRenderer() {
         private Font f = null;
         private Font fbold = null;

         @Override
         public Component getTableCellRendererComponent(JTable var1, Object var2, boolean var3, boolean var4, int var5, int var6) {
            Component var7 = super.getTableCellRendererComponent(var1, var2, var3, var4, var5, var6);
            if (this.f == null) {
               this.f = var7.getFont();
               this.f = new Font(this.f.getName(), this.f.getStyle(), 24);
               this.fbold = this.f.deriveFont(1);
            }

            if (var6 == 0) {
               var7.setBackground(Color.gray);
               var7.setFont(this.fbold);
            } else {
               var7.setBackground(Color.lightGray);
               var7.setFont(this.f);
               if (var5 * 10 + (var6 - 1) == SpeicherAnzeige.this.geändert) {
                  var7.setForeground(Color.red);
               } else {
                  var7.setForeground(Color.black);
               }
            }

            return var7;
         }
      });
      Font var3 = this.tableGross.getTableHeader().getFont();
      this.tableGross.getTableHeader().setFont(new Font(var3.getName(), 1, 24));
      this.scrollpaneGross = new JScrollPane(this.tableGross);
      this.content.add(this.scrollpane, "Center");
      this.fenster.setSize(new Dimension(800, 500));
      this.fenster.setLocation(600, 50);
      this.fenster.setVisible(true);
   }

   private void DarstellungsartSetzen(Darstellungsart var1) {
      this.darstellung = var1;
      this.ganzzahlItem.setSelected(var1 == Darstellungsart.ganzeZahl);
      this.natzahlItem.setSelected(var1 == Darstellungsart.natürlicheZahl);
      this.hexaItem.setSelected(var1 == Darstellungsart.hexadezimal);
      this.opcodeItem.setSelected(var1 == Darstellungsart.opcode);
      this.scrollpane.invalidate();
      this.scrollpane.repaint();
      this.scrollpaneGross.invalidate();
      this.scrollpaneGross.repaint();
      this.kontrolleur.CpuDarstellungSetzen(var1);
      this.kontrolleur.CpuInvalidieren();
   }

   @Override
   protected void MenüsErzeugen() {
      super.MenüsErzeugen();
      this.schließenItem.setEnabled(false);
      this.sichernItem.setEnabled(false);
      this.sichernUnterItem.setEnabled(false);
      this.druckenItem.setEnabled(false);
      JMenuItem var1 = new JMenuItem("Widerrufen", 90);
      var1.setAccelerator(KeyStroke.getKeyStroke(90, kommando));
      var1.setEnabled(false);
      this.bearbeitenMenü.add(var1);
      var1 = new JMenuItem("Wiederholen");
      var1.setAccelerator(KeyStroke.getKeyStroke(90, 64 + kommando));
      var1.setEnabled(false);
      this.bearbeitenMenü.add(var1);
      this.bearbeitenMenü.addSeparator();
      var1 = new JMenuItem("Ausschneiden", 88);
      var1.setAccelerator(KeyStroke.getKeyStroke(88, kommando));
      var1.setEnabled(false);
      this.bearbeitenMenü.add(var1);
      var1 = new JMenuItem("Kopieren", 67);
      var1.setAccelerator(KeyStroke.getKeyStroke(67, kommando));
      var1.setEnabled(false);
      this.bearbeitenMenü.add(var1);
      var1 = new JMenuItem("Einfügen", 86);
      var1.setAccelerator(KeyStroke.getKeyStroke(86, kommando));
      var1.setEnabled(false);
      this.bearbeitenMenü.add(var1);
      var1 = new JMenuItem("Alles auswählen", 65);
      var1.setAccelerator(KeyStroke.getKeyStroke(65, kommando));
      var1.setEnabled(false);
      this.bearbeitenMenü.add(var1);
      this.werkzeugMenü.addSeparator();
      var1 = new JMenuItem("Speicher löschen", 65);
      var1.setEnabled(true);
      var1.addActionListener(new ActionListener() {
         @Override
         public void actionPerformed(ActionEvent var1) {
            SpeicherAnzeige.this.kontrolleur.SpeicherLöschen();
         }
      });
      this.werkzeugMenü.add(var1);
      this.werkzeugMenü.addSeparator();
      JMenu var2 = new JMenu("Darstellung");
      var2.setEnabled(true);
      this.ganzzahlItem = new JCheckBoxMenuItem("Zahl mit Vorzeichen");
      this.ganzzahlItem.setEnabled(true);
      this.ganzzahlItem.setSelected(true);
      this.ganzzahlItem.addActionListener(new ActionListener() {
         @Override
         public void actionPerformed(ActionEvent var1) {
            SpeicherAnzeige.this.DarstellungsartSetzen(Darstellungsart.ganzeZahl);
         }
      });
      var2.add(this.ganzzahlItem);
      this.natzahlItem = new JCheckBoxMenuItem("Zahl ohne Vorzeichen");
      this.natzahlItem.setEnabled(true);
      this.natzahlItem.setSelected(false);
      this.natzahlItem.addActionListener(new ActionListener() {
         @Override
         public void actionPerformed(ActionEvent var1) {
            SpeicherAnzeige.this.DarstellungsartSetzen(Darstellungsart.natürlicheZahl);
         }
      });
      var2.add(this.natzahlItem);
      this.hexaItem = new JCheckBoxMenuItem("Zahl hexadezimal");
      this.hexaItem.setEnabled(true);
      this.hexaItem.setSelected(false);
      this.hexaItem.addActionListener(new ActionListener() {
         @Override
         public void actionPerformed(ActionEvent var1) {
            SpeicherAnzeige.this.DarstellungsartSetzen(Darstellungsart.hexadezimal);
         }
      });
      var2.add(this.hexaItem);
      this.opcodeItem = new JCheckBoxMenuItem("Opcodes anzeigen");
      this.opcodeItem.setEnabled(true);
      this.opcodeItem.setSelected(false);
      this.opcodeItem.addActionListener(new ActionListener() {
         @Override
         public void actionPerformed(ActionEvent var1) {
            SpeicherAnzeige.this.DarstellungsartSetzen(Darstellungsart.opcode);
         }
      });
      var2.add(this.opcodeItem);
      this.werkzeugMenü.add(var2);
      this.werkzeugMenü.addSeparator();
      this.editItem = new JCheckBoxMenuItem("Speicher editieren");
      this.editItem.setEnabled(true);
      this.editItem.setSelected(false);
      this.editItem.addActionListener(new ActionListener() {
         @Override
         public void actionPerformed(ActionEvent var1) {
            SpeicherAnzeige.this.editierbar = SpeicherAnzeige.this.editItem.isSelected();
         }
      });
      this.werkzeugMenü.add(this.editItem);
   }

   @Override
   protected void DarstellungsgrößeSetzen(boolean var1) {
      if (var1) {
         this.content.remove(this.scrollpane);
         this.content.add(this.scrollpaneGross, "Center");
         this.scrollpaneGross.invalidate();
         this.scrollpaneGross.repaint();
      } else {
         this.content.remove(this.scrollpaneGross);
         this.content.add(this.scrollpane, "Center");
         this.scrollpane.invalidate();
         this.scrollpane.repaint();
      }

      this.content.revalidate();
   }

   @Override
   public void SpeicherGeändertMelden(int var1) {
      this.geändert = var1;
      this.scrollpane.invalidate();
      this.scrollpane.repaint();
      this.scrollpaneGross.invalidate();
      this.scrollpaneGross.repaint();
   }
}
