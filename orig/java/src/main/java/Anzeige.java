import java.awt.Desktop;
import java.awt.Desktop.Action;
import java.awt.desktop.AboutEvent;
import java.awt.desktop.AboutHandler;
import java.awt.desktop.OpenFilesEvent;
import java.awt.desktop.OpenFilesHandler;
import java.awt.desktop.PreferencesEvent;
import java.awt.desktop.PreferencesHandler;
import java.awt.desktop.QuitEvent;
import java.awt.desktop.QuitHandler;
import java.awt.desktop.QuitResponse;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;
import java.io.File;
import java.net.URI;
import javax.swing.JCheckBoxMenuItem;
import javax.swing.JFrame;
import javax.swing.JMenu;
import javax.swing.JMenuBar;
import javax.swing.JMenuItem;
import javax.swing.KeyStroke;
import javax.swing.UIManager;

abstract class Anzeige implements AboutHandler, QuitHandler, OpenFilesHandler, PreferencesHandler {
   protected JFrame fenster;
   protected JMenuBar menüZeile;
   protected JMenu dateiMenü;
   protected JMenu bearbeitenMenü;
   protected JMenu werkzeugMenü;
   protected JMenu fensterMenü;
   protected JMenuItem schließenItem;
   protected JMenuItem sichernItem;
   protected JMenuItem sichernUnterItem;
   protected JMenuItem druckenItem;
   protected JCheckBoxMenuItem größeItem;
   protected KontrolleurInterface kontrolleur;
   protected Anzeige selbst;
   private static boolean erster = true;
   protected static boolean isMac;
   protected static int kommando;
   private static boolean hatAboutHandler = false;

   @Override
   public void handleAbout(AboutEvent var1) {
      Ueber.Zeigen();
   }

   @Override
   public void handleQuitRequestWith(QuitEvent var1, QuitResponse var2) {
      this.kontrolleur.BeendenAusführen();
      var2.cancelQuit();
   }

   @Override
   public void openFiles(OpenFilesEvent var1) {
      for (File var4 : var1.getFiles()) {
         this.kontrolleur.ÖffnenAusführen(var4.getPath());
      }
   }

   @Override
   public void handlePreferences(PreferencesEvent var1) {
   }

   private void DesktopEventsVorbereiten() {
      if (Desktop.isDesktopSupported()) {
         Desktop var1 = Desktop.getDesktop();
         if (var1.isSupported(Action.APP_ABOUT)) {
            var1.setAboutHandler(this);
            hatAboutHandler = true;
         }

         if (var1.isSupported(Action.APP_QUIT_HANDLER)) {
            var1.setQuitHandler(this);
         }

         if (var1.isSupported(Action.APP_OPEN_FILE)) {
            var1.setOpenFileHandler(this);
         }

         if (var1.isSupported(Action.APP_PREFERENCES)) {
            var1.setPreferencesHandler(this);
         }
      }
   }

   Anzeige(KontrolleurInterface var1) {
      this.kontrolleur = var1;
      this.selbst = this;
      if (erster) {
         erster = false;
         this.DesktopEventsVorbereiten();
         isMac = System.getProperty("os.name", "").startsWith("Mac");
         if (isMac) {
            System.setProperty("apple.laf.useScreenMenuBar", "true");
            kommando = 256;
         } else {
            kommando = 128;
         }

         try {
            UIManager.setLookAndFeel(UIManager.getSystemLookAndFeelClassName());
         } catch (Exception var3) {
         }
      }

      this.MenüsErzeugen();
      this.OberflächeAufbauen();
      if (isMac) {
      }
   }

   protected abstract void OberflächeAufbauen();

   protected void MenüsErzeugen() {
      this.menüZeile = new JMenuBar();
      this.dateiMenü = new JMenu("Ablage");
      this.menüZeile.add(this.dateiMenü);
      JMenuItem var1 = new JMenuItem("Neu", 78);
      var1.setAccelerator(KeyStroke.getKeyStroke(78, kommando));
      var1.addActionListener(new ActionListener() {
         @Override
         public void actionPerformed(ActionEvent var1) {
            Anzeige.this.kontrolleur.NeuAusführen();
         }
      });
      this.dateiMenü.add(var1);
      var1 = new JMenuItem("Öffnen …", 79);
      var1.setAccelerator(KeyStroke.getKeyStroke(79, kommando));
      var1.addActionListener(new ActionListener() {
         @Override
         public void actionPerformed(ActionEvent var1) {
            Anzeige.this.kontrolleur.ÖffnenAusführen();
         }
      });
      this.dateiMenü.add(var1);
      this.dateiMenü.addSeparator();
      this.schließenItem = new JMenuItem("Schließen", 87);
      this.schließenItem.setAccelerator(KeyStroke.getKeyStroke(87, kommando));
      this.dateiMenü.add(this.schließenItem);
      this.sichernItem = new JMenuItem("Sichern", 83);
      this.sichernItem.setAccelerator(KeyStroke.getKeyStroke(83, kommando));
      this.dateiMenü.add(this.sichernItem);
      this.sichernUnterItem = new JMenuItem("Sichern unter …");
      this.sichernUnterItem.setAccelerator(KeyStroke.getKeyStroke(83, kommando + 64));
      this.dateiMenü.add(this.sichernUnterItem);
      this.dateiMenü.addSeparator();
      this.druckenItem = new JMenuItem("Drucken …");
      this.druckenItem.setAccelerator(KeyStroke.getKeyStroke(80, kommando));
      this.dateiMenü.add(this.druckenItem);
      if (!isMac) {
         this.dateiMenü.addSeparator();
         var1 = new JMenuItem("Beenden", 81);
         var1.setAccelerator(KeyStroke.getKeyStroke(81, kommando));
         var1.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent var1) {
               Anzeige.this.kontrolleur.BeendenAusführen();
            }
         });
         this.dateiMenü.add(var1);
      }

      this.bearbeitenMenü = new JMenu("Bearbeiten");
      this.menüZeile.add(this.bearbeitenMenü);
      this.werkzeugMenü = new JMenu("Werkzeuge");
      this.menüZeile.add(this.werkzeugMenü);
      this.größeItem = new JCheckBoxMenuItem("Große Darstellung");
      this.größeItem.setEnabled(true);
      this.größeItem.setSelected(false);
      this.größeItem.addActionListener(new ActionListener() {
         @Override
         public void actionPerformed(ActionEvent var1) {
            Anzeige.this.DarstellungsgrößeSetzen(Anzeige.this.größeItem.isSelected());
         }
      });
      this.werkzeugMenü.add(this.größeItem);
      this.fensterMenü = new JMenu("Fenster");
      this.menüZeile.add(this.fensterMenü);
      if (!hatAboutHandler) {
         var1 = new JMenuItem("Über Minimaschine");
         var1.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent var1) {
               Ueber.Zeigen();
            }
         });
         this.fensterMenü.add(var1);
         this.fensterMenü.addSeparator();
      }

      if (Desktop.isDesktopSupported() && Desktop.getDesktop().isSupported(Action.BROWSE)) {
         var1 = new JMenuItem("Manual");
         var1.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent var1) {
               try {
                  Desktop.getDesktop().browse(new URI("https://schule.awiedemann.de/manualmini"));
               } catch (Exception var3) {
                  System.out.println("Fehler: " + var3);
               }
            }
         });
         this.fensterMenü.add(var1);
      }

      var1 = new JMenuItem("CPU-Fenster");
      var1.addActionListener(new ActionListener() {
         @Override
         public void actionPerformed(ActionEvent var1) {
            Anzeige.this.kontrolleur.CpuFensterAuswählen();
         }
      });
      this.fensterMenü.add(var1);
      var1 = new JMenuItem("Speicher-Fenster");
      var1.addActionListener(new ActionListener() {
         @Override
         public void actionPerformed(ActionEvent var1) {
            Anzeige.this.kontrolleur.SpeicherFensterAuswählen();
         }
      });
      this.fensterMenü.add(var1);
      this.fensterMenü.addSeparator();
   }

   protected abstract void DarstellungsgrößeSetzen(boolean var1);

   private String TitelGeben() {
      return this.fenster.getTitle();
   }

   void FenstereintragHinzufügen(int var1, Anzeige var2) {
      JMenuItem var3 = new JMenuItem(var2.TitelGeben());
      var3.addActionListener(new Anzeige.FensterAktion(var2));
      this.fensterMenü.insert(var3, var1 + 3);
   }

   void FenstereintragEntfernen(int var1) {
      this.fensterMenü.remove(var1 + 3);
   }

   void FenstereintragÄndern(int var1, Anzeige var2) {
      this.fensterMenü.getItem(var1 + 3).setText(var2.TitelGeben());
   }

   void Aktivieren() {
      if (!this.fenster.isVisible()) {
         this.fenster.setVisible(true);
      }

      this.fenster.toFront();
   }

   void Ausblenden() {
      this.fenster.setVisible(false);
   }

   void BeendenMitteilen() {
   }

   static boolean IstMacOS() {
      return isMac;
   }

   class FensterAktion implements ActionListener {
      private Anzeige anzeige;

      FensterAktion(Anzeige nullx) {
         this.anzeige = nullx;
      }

      @Override
      public void actionPerformed(ActionEvent var1) {
         this.anzeige.Aktivieren();
      }
   }
}
