// Translations for the video screens (popup Video tab, recorder, Video Studio).
// English is the source text and the key. The language follows GoFully's setting ("system" uses
// the browser's language), and covers the languages the store listing ships in: de, es, fr, pt.
//
// translatePage() translates the page once and then watches it, so text set later from code
// (status lines, errors, dialogs) is translated as it appears. Strings with numbers or names in
// them go through tr() with {placeholders}.

type Lang = "es" | "fr" | "de" | "pt";

// [English, Spanish, French, German, Portuguese (Brazil)]
const ROWS: [string, string, string, string, string][] = [
  // Popup Video tab
  ["Image", "Imagen", "Image", "Bild", "Imagem"],
  ["Video", "Vídeo", "Vidéo", "Video", "Vídeo"],
  ["Record video", "Grabar vídeo", "Enregistrer une vidéo", "Video aufnehmen", "Gravar vídeo"],
  ["Record screen", "Grabar pantalla", "Enregistrer l'écran", "Bildschirm aufnehmen", "Gravar tela"],
  ["A tab, a window or your whole screen", "Una pestaña, una ventana o toda la pantalla", "Un onglet, une fenêtre ou tout l'écran", "Ein Tab, ein Fenster oder der ganze Bildschirm", "Uma aba, uma janela ou a tela inteira"],
  ["Screen + camera", "Pantalla + cámara", "Écran + caméra", "Bildschirm + Kamera", "Tela + câmera"],
  ["You in a bubble", "Tú en una burbuja", "Vous dans une bulle", "Sie in einer Blase", "Você em uma bolha"],
  ["Camera only", "Solo cámara", "Caméra seule", "Nur Kamera", "Só câmera"],
  ["Just you, talking", "Solo tú, hablando", "Juste vous, qui parlez", "Nur Sie, im Gespräch", "Só você, falando"],
  ["Microphone", "Micrófono", "Micro", "Mikrofon", "Microfone"],
  ["Tab and system audio", "Audio de la pestaña y del sistema", "Son de l'onglet et du système", "Tab- und Systemton", "Áudio da aba e do sistema"],
  ["Countdown", "Cuenta atrás", "Compte à rebours", "Countdown", "Contagem regressiva"],
  ["Countdown before recording", "Cuenta atrás antes de grabar", "Compte à rebours avant l'enregistrement", "Countdown vor der Aufnahme", "Contagem regressiva antes de gravar"],
  ["Off", "No", "Non", "Aus", "Desligado"],
  ["Edit every recording in Video Studio", "Edita cada grabación en Video Studio", "Modifiez chaque enregistrement dans Video Studio", "Jede Aufnahme im Video Studio bearbeiten", "Edite cada gravação no Video Studio"],
  ["Recordings", "Grabaciones", "Enregistrements", "Aufnahmen", "Gravações"],

  // Recorder
  ["New recording", "Nueva grabación", "Nouvel enregistrement", "Neue Aufnahme", "Nova gravação"],
  ["New recording · GoFully", "Nueva grabación · GoFully", "Nouvel enregistrement · GoFully", "Neue Aufnahme · GoFully", "Nova gravação · GoFully"],
  ["Everything is recorded and edited on your device.", "Todo se graba y se edita en tu dispositivo.", "Tout est enregistré et modifié sur votre appareil.", "Alles wird auf Ihrem Gerät aufgenommen und bearbeitet.", "Tudo é gravado e editado no seu dispositivo."],
  ["What to record", "Qué grabar", "Que faut-il enregistrer", "Was aufnehmen", "O que gravar"],
  ["Screen", "Pantalla", "Écran", "Bildschirm", "Tela"],
  ["Camera", "Cámara", "Caméra", "Kamera", "Câmera"],
  ["No microphone", "Sin micrófono", "Pas de micro", "Kein Mikrofon", "Sem microfone"],
  ["Mic cleanup", "Limpieza del micro", "Nettoyage du micro", "Mikrofon-Bereinigung", "Limpeza do microfone"],
  ["Noise suppression", "Supresión de ruido", "Suppression du bruit", "Rauschunterdrückung", "Supressão de ruído"],
  ["Echo cancellation", "Cancelación de eco", "Annulation de l'écho", "Echounterdrückung", "Cancelamento de eco"],
  ["Sound", "Sonido", "Son", "Ton", "Som"],
  ["Start recording", "Empezar a grabar", "Démarrer l'enregistrement", "Aufnahme starten", "Começar a gravar"],
  ["Chrome asks what to share: a tab, a window or your whole screen. Stop from the small control window or Chrome's \"Stop sharing\" bar.", "Chrome te pregunta qué compartir: una pestaña, una ventana o toda la pantalla. Para desde la pequeña ventana de control o la barra «Dejar de compartir» de Chrome.", "Chrome demande quoi partager : un onglet, une fenêtre ou tout l'écran. Arrêtez depuis la petite fenêtre de contrôle ou la barre « Arrêter le partage » de Chrome.", "Chrome fragt, was geteilt wird: ein Tab, ein Fenster oder der ganze Bildschirm. Beenden Sie im kleinen Steuerfenster oder über Chromes Leiste „Freigabe beenden“.", "O Chrome pergunta o que compartilhar: uma aba, uma janela ou a tela inteira. Pare pela pequena janela de controle ou pela barra \"Parar de compartilhar\" do Chrome."],
  ["Recording", "Grabando", "Enregistrement", "Aufnahme läuft", "Gravando"],
  ["Paused", "En pausa", "En pause", "Pausiert", "Pausado"],
  ["Pause", "Pausa", "Pause", "Pause", "Pausar"],
  ["Resume", "Reanudar", "Reprendre", "Fortsetzen", "Retomar"],
  ["Stop", "Parar", "Arrêter", "Stopp", "Parar"],
  ["Restart", "Reiniciar", "Recommencer", "Neu starten", "Reiniciar"],
  ["Discard", "Descartar", "Supprimer", "Verwerfen", "Descartar"],
  ["Stop and edit", "Parar y editar", "Arrêter et modifier", "Beenden und bearbeiten", "Parar e editar"],
  ["You can leave this tab. The recording keeps going until you stop it.", "Puedes salir de esta pestaña. La grabación sigue hasta que la detengas.", "Vous pouvez quitter cet onglet. L'enregistrement continue jusqu'à ce que vous l'arrêtiez.", "Sie können diesen Tab verlassen. Die Aufnahme läuft weiter, bis Sie sie beenden.", "Você pode sair desta aba. A gravação continua até você pará-la."],
  ["Recover", "Recuperar", "Récupérer", "Wiederherstellen", "Recuperar"],
  ["GoFully couldn't use your camera. Allow camera access for this page, or pick Screen.", "GoFully no pudo usar tu cámara. Permite el acceso a la cámara en esta página o elige Pantalla.", "GoFully n'a pas pu utiliser votre caméra. Autorisez l'accès à la caméra pour cette page, ou choisissez Écran.", "GoFully konnte Ihre Kamera nicht verwenden. Erlauben Sie den Kamerazugriff für diese Seite oder wählen Sie Bildschirm.", "O GoFully não conseguiu usar sua câmera. Permita o acesso à câmera nesta página ou escolha Tela."],
  ["GoFully couldn't use your microphone. Allow microphone access, or choose No microphone.", "GoFully no pudo usar tu micrófono. Permite el acceso al micrófono o elige Sin micrófono.", "GoFully n'a pas pu utiliser votre micro. Autorisez l'accès au micro, ou choisissez Pas de micro.", "GoFully konnte Ihr Mikrofon nicht verwenden. Erlauben Sie den Mikrofonzugriff oder wählen Sie Kein Mikrofon.", "O GoFully não conseguiu usar seu microfone. Permita o acesso ao microfone ou escolha Sem microfone."],
  ["Recording didn't start: nothing was chosen to share.", "La grabación no empezó: no se eligió nada para compartir.", "L'enregistrement n'a pas démarré : rien n'a été choisi pour le partage.", "Die Aufnahme hat nicht begonnen: Es wurde nichts zum Teilen ausgewählt.", "A gravação não começou: nada foi escolhido para compartilhar."],
  ["Recording couldn't start. Check that Chrome can share your screen, then try again.", "No se pudo empezar a grabar. Comprueba que Chrome puede compartir tu pantalla e inténtalo de nuevo.", "L'enregistrement n'a pas pu démarrer. Vérifiez que Chrome peut partager votre écran, puis réessayez.", "Die Aufnahme konnte nicht starten. Prüfen Sie, ob Chrome Ihren Bildschirm teilen darf, und versuchen Sie es erneut.", "Não foi possível começar a gravar. Verifique se o Chrome pode compartilhar sua tela e tente de novo."],
  ["Discard this recording? It can't be recovered.", "¿Descartar esta grabación? No se puede recuperar.", "Supprimer cet enregistrement ? Il ne pourra pas être récupéré.", "Diese Aufnahme verwerfen? Sie kann nicht wiederhergestellt werden.", "Descartar esta gravação? Ela não poderá ser recuperada."],
  ["Start over? The current take is thrown away.", "¿Empezar de nuevo? La toma actual se descarta.", "Recommencer ? La prise en cours sera supprimée.", "Neu beginnen? Die aktuelle Aufnahme wird verworfen.", "Começar de novo? A tomada atual será descartada."],
  ["Throw away the unsaved recording? It can't be recovered.", "¿Descartar la grabación sin guardar? No se puede recuperar.", "Supprimer l'enregistrement non sauvegardé ? Il ne pourra pas être récupéré.", "Die ungespeicherte Aufnahme verwerfen? Sie kann nicht wiederhergestellt werden.", "Descartar a gravação não salva? Ela não poderá ser recuperada."],
  ["A {time} recording from {when} didn't finish saving.", "Una grabación de {time} del {when} no terminó de guardarse.", "Un enregistrement de {time} du {when} n'a pas fini d'être sauvegardé.", "Eine Aufnahme von {time} vom {when} wurde nicht fertig gespeichert.", "Uma gravação de {time} de {when} não terminou de ser salva."],

  // Studio: header and library
  ["Video Studio", "Video Studio", "Video Studio", "Video Studio", "Video Studio"],
  ["Search recordings", "Buscar grabaciones", "Rechercher des enregistrements", "Aufnahmen durchsuchen", "Pesquisar gravações"],
  ["No recordings yet", "Aún no hay grabaciones", "Pas encore d'enregistrement", "Noch keine Aufnahmen", "Nenhuma gravação ainda"],
  ["Record your screen, your camera or both. Everything stays on this device.", "Graba tu pantalla, tu cámara o ambas. Todo se queda en este dispositivo.", "Enregistrez votre écran, votre caméra ou les deux. Tout reste sur cet appareil.", "Nehmen Sie Ihren Bildschirm, Ihre Kamera oder beides auf. Alles bleibt auf diesem Gerät.", "Grave sua tela, sua câmera ou as duas. Tudo fica neste dispositivo."],
  ["{n} recording on this device", "{n} grabación en este dispositivo", "{n} enregistrement sur cet appareil", "{n} Aufnahme auf diesem Gerät", "{n} gravação neste dispositivo"],
  ["{n} recordings on this device", "{n} grabaciones en este dispositivo", "{n} enregistrements sur cet appareil", "{n} Aufnahmen auf diesem Gerät", "{n} gravações neste dispositivo"],
  ["Delete recording", "Eliminar grabación", "Supprimer l'enregistrement", "Aufnahme löschen", "Excluir gravação"],
  ["Delete", "Eliminar", "Supprimer", "Löschen", "Excluir"],
  ["Cancel", "Cancelar", "Annuler", "Abbrechen", "Cancelar"],
  ["Delete this recording? It can't be recovered.", "¿Eliminar esta grabación? No se puede recuperar.", "Supprimer cet enregistrement ? Il ne pourra pas être récupéré.", "Diese Aufnahme löschen? Sie kann nicht wiederhergestellt werden.", "Excluir esta gravação? Ela não poderá ser recuperada."],
  ["That recording isn't on this device any more. It may have been deleted, or the link came from another computer.", "Esa grabación ya no está en este dispositivo. Puede que se haya eliminado o que el enlace venga de otro ordenador.", "Cet enregistrement n'est plus sur cet appareil. Il a peut-être été supprimé, ou le lien vient d'un autre ordinateur.", "Diese Aufnahme ist nicht mehr auf diesem Gerät. Sie wurde vielleicht gelöscht, oder der Link stammt von einem anderen Computer.", "Essa gravação não está mais neste dispositivo. Ela pode ter sido excluída ou o link veio de outro computador."],
  ["Saved", "Guardado", "Enregistré", "Gespeichert", "Salvo"],
  ["Video Studio · GoFully", "Video Studio · GoFully", "Video Studio · GoFully", "Video Studio · GoFully", "Video Studio · GoFully"],

  // Studio: transport and timeline
  ["Play", "Reproducir", "Lire", "Abspielen", "Reproduzir"],
  ["Play (Space)", "Reproducir (Espacio)", "Lire (Espace)", "Abspielen (Leertaste)", "Reproduzir (Espaço)"],
  ["Pause (Space)", "Pausa (Espacio)", "Pause (Espace)", "Pause (Leertaste)", "Pausar (Espaço)"],
  ["Back to start", "Volver al inicio", "Retour au début", "Zum Anfang", "Voltar ao início"],
  ["Back to start (Home)", "Volver al inicio (Inicio)", "Retour au début (Début)", "Zum Anfang (Pos1)", "Voltar ao início (Home)"],
  ["Skip to end", "Ir al final", "Aller à la fin", "Zum Ende", "Ir para o fim"],
  ["Skip to end (End)", "Ir al final (Fin)", "Aller à la fin (Fin)", "Zum Ende (Ende)", "Ir para o fim (End)"],
  ["Split at playhead", "Dividir en el cabezal", "Couper à la tête de lecture", "Am Abspielkopf teilen", "Dividir no cursor"],
  ["Split at playhead (S)", "Dividir en el cabezal (S)", "Couper à la tête de lecture (S)", "Am Abspielkopf teilen (S)", "Dividir no cursor (S)"],
  ["Delete selection", "Eliminar selección", "Supprimer la sélection", "Auswahl löschen", "Excluir seleção"],
  ["Delete selection (Delete)", "Eliminar selección (Supr)", "Supprimer la sélection (Suppr)", "Auswahl löschen (Entf)", "Excluir seleção (Delete)"],
  ["Undo", "Deshacer", "Annuler", "Rückgängig", "Desfazer"],
  ["Undo (⌘Z)", "Deshacer (⌘Z)", "Annuler (⌘Z)", "Rückgängig (⌘Z)", "Desfazer (⌘Z)"],
  ["Redo", "Rehacer", "Rétablir", "Wiederholen", "Refazer"],
  ["Redo (⇧⌘Z)", "Rehacer (⇧⌘Z)", "Rétablir (⇧⌘Z)", "Wiederholen (⇧⌘Z)", "Refazer (⇧⌘Z)"],
  ["Reset", "Restablecer", "Réinitialiser", "Zurücksetzen", "Redefinir"],
  ["Undo every cut and trim", "Deshacer todos los cortes y recortes", "Annuler toutes les coupes", "Alle Schnitte rückgängig machen", "Desfazer todos os cortes"],
  ["Add", "Añadir", "Ajouter", "Hinzufügen", "Adicionar"],
  ["Zoom at playhead", "Zoom en el cabezal", "Zoom à la tête de lecture", "Zoom am Abspielkopf", "Zoom no cursor"],
  ["Add zoom at playhead", "Añadir zoom en el cabezal", "Ajouter un zoom à la tête de lecture", "Zoom am Abspielkopf hinzufügen", "Adicionar zoom no cursor"],
  ["Zoom timeline in", "Acercar la línea de tiempo", "Agrandir la timeline", "Zeitleiste vergrößern", "Aproximar a linha do tempo"],
  ["Zoom timeline out", "Alejar la línea de tiempo", "Réduire la timeline", "Zeitleiste verkleinern", "Afastar a linha do tempo"],
  ["Zoom in (⌘=)", "Acercar (⌘=)", "Agrandir (⌘=)", "Vergrößern (⌘=)", "Aproximar (⌘=)"],
  ["Zoom out (⌘−)", "Alejar (⌘−)", "Réduire (⌘−)", "Verkleinern (⌘−)", "Afastar (⌘−)"],
  ["Fit timeline (⌘0)", "Ajustar la línea de tiempo (⌘0)", "Ajuster la timeline (⌘0)", "Zeitleiste einpassen (⌘0)", "Ajustar a linha do tempo (⌘0)"],
  ["Resize the timeline", "Cambiar el tamaño de la línea de tiempo", "Redimensionner la timeline", "Größe der Zeitleiste ändern", "Redimensionar a linha do tempo"],
  ["Drag to resize the timeline. Double-click to reset.", "Arrastra para cambiar el tamaño de la línea de tiempo. Doble clic para restablecer.", "Faites glisser pour redimensionner la timeline. Double-cliquez pour réinitialiser.", "Ziehen, um die Zeitleiste anzupassen. Doppelklick zum Zurücksetzen.", "Arraste para redimensionar a linha do tempo. Clique duas vezes para redefinir."],
  ["Clips", "Clips", "Clips", "Clips", "Clipes"],
  ["Zooms", "Zooms", "Zooms", "Zooms", "Zooms"],
  ["Clip {n}", "Clip {n}", "Clip {n}", "Clip {n}", "Clipe {n}"],
  ["Right-click or press Z to add a zoom at the playhead", "Haz clic derecho o pulsa Z para añadir un zoom en el cabezal", "Clic droit ou touche Z pour ajouter un zoom à la tête de lecture", "Rechtsklick oder Z drücken, um am Abspielkopf zu zoomen", "Clique com o botão direito ou pressione Z para adicionar um zoom no cursor"],

  // Studio: inspector
  ["Inspector", "Inspector", "Inspecteur", "Inspektor", "Inspetor"],
  ["Hide inspector (⌘I)", "Ocultar inspector (⌘I)", "Masquer l'inspecteur (⌘I)", "Inspektor ausblenden (⌘I)", "Ocultar inspetor (⌘I)"],
  ["Show inspector (⌘I)", "Mostrar inspector (⌘I)", "Afficher l'inspecteur (⌘I)", "Inspektor einblenden (⌘I)", "Mostrar inspetor (⌘I)"],
  ["Show or hide the inspector", "Mostrar u ocultar el inspector", "Afficher ou masquer l'inspecteur", "Inspektor ein- oder ausblenden", "Mostrar ou ocultar o inspetor"],
  ["Styles", "Estilos", "Styles", "Stile", "Estilos"],
  ["Default", "Predeterminado", "Par défaut", "Standard", "Padrão"],
  ["Clean", "Limpio", "Épuré", "Klar", "Limpo"],
  ["Night", "Noche", "Nuit", "Nacht", "Noite"],
  ["Social", "Redes", "Réseaux", "Social", "Redes"],
  ["Save style", "Guardar estilo", "Enregistrer le style", "Stil speichern", "Salvar estilo"],
  ["Save the current look as a style", "Guardar el aspecto actual como estilo", "Enregistrer l'apparence actuelle comme style", "Aktuelles Aussehen als Stil speichern", "Salvar a aparência atual como estilo"],
  ["Apply style {name}", "Aplicar estilo {name}", "Appliquer le style {name}", "Stil {name} anwenden", "Aplicar estilo {name}"],
  ["Style {n}", "Estilo {n}", "Style {n}", "Stil {n}", "Estilo {n}"],
  ["Canvas", "Lienzo", "Format", "Format", "Tela"],
  ["Original", "Original", "Original", "Original", "Original"],
  ["Portrait", "Vertical", "Portrait", "Hochformat", "Retrato"],
  ["Frame", "Marco", "Cadre", "Rahmen", "Moldura"],
  ["Padding", "Margen", "Marge", "Abstand", "Margem"],
  ["Corners", "Esquinas", "Coins", "Ecken", "Cantos"],
  ["Shadow", "Sombra", "Ombre", "Schatten", "Sombra"],
  ["Reset padding, corners and shadow", "Restablecer margen, esquinas y sombra", "Réinitialiser la marge, les coins et l'ombre", "Abstand, Ecken und Schatten zurücksetzen", "Redefinir margem, cantos e sombra"],
  ["Show camera", "Mostrar cámara", "Afficher la caméra", "Kamera zeigen", "Mostrar câmera"],
  ["Bubble", "Burbuja", "Bulle", "Blase", "Bolha"],
  ["Circle", "Círculo", "Cercle", "Kreis", "Círculo"],
  ["Split", "Dividido", "Partagé", "Geteilt", "Dividido"],
  ["Corner", "Esquina", "Coin", "Ecke", "Canto"],
  ["Camera corner", "Esquina de la cámara", "Coin de la caméra", "Kamera-Ecke", "Canto da câmera"],
  ["Top left", "Arriba a la izquierda", "En haut à gauche", "Oben links", "Superior esquerdo"],
  ["Top right", "Arriba a la derecha", "En haut à droite", "Oben rechts", "Superior direito"],
  ["Bottom left", "Abajo a la izquierda", "En bas à gauche", "Unten links", "Inferior esquerdo"],
  ["Bottom right", "Abajo a la derecha", "En bas à droite", "Unten rechts", "Inferior direito"],
  ["Shape", "Forma", "Forme", "Form", "Formato"],
  ["Camera shape", "Forma de la cámara", "Forme de la caméra", "Kameraform", "Formato da câmera"],
  ["Square", "Cuadrado", "Carré", "Quadrat", "Quadrado"],
  ["Size", "Tamaño", "Taille", "Größe", "Tamanho"],
  ["Camera size", "Tamaño de la cámara", "Taille de la caméra", "Kameragröße", "Tamanho da câmera"],
  ["Rounding", "Redondeo", "Arrondi", "Rundung", "Arredondamento"],
  ["Camera rounding", "Redondeo de la cámara", "Arrondi de la caméra", "Kamera-Rundung", "Arredondamento da câmera"],
  ["Shrink", "Reducir", "Réduire", "Verkleinern", "Reduzir"],
  ["Shrink the camera during zooms", "Reducir la cámara durante los zooms", "Réduire la caméra pendant les zooms", "Kamera beim Zoomen verkleinern", "Reduzir a câmera durante os zooms"],
  ["How much smaller the camera gets while a zoom is pushing in", "Cuánto se reduce la cámara mientras un zoom se acerca", "De combien la caméra rétrécit pendant un zoom", "Wie stark die Kamera beim Hineinzoomen schrumpft", "Quanto a câmera diminui enquanto um zoom se aproxima"],
  ["Camera side", "Lado de la cámara", "Côté de la caméra", "Kameraseite", "Lado da câmera"],
  ["Left", "Izquierda", "Gauche", "Links", "Esquerda"],
  ["Right", "Derecha", "Droite", "Rechts", "Direita"],
  ["Fit", "Ajustar", "Ajuster", "Einpassen", "Ajustar"],
  ["Fill", "Rellenar", "Remplir", "Füllen", "Preencher"],
  ["How the screen fills its side", "Cómo llena la pantalla su lado", "Comment l'écran remplit son côté", "Wie der Bildschirm seine Seite füllt", "Como a tela preenche seu lado"],
  ["Width", "Ancho", "Largeur", "Breite", "Largura"],
  ["Camera width", "Ancho de la cámara", "Largeur de la caméra", "Kamerabreite", "Largura da câmera"],
  ["Spacing", "Espaciado", "Espacement", "Abstand", "Espaçamento"],
  ["This recording has no camera. Record with Screen + camera to put yourself in the video.", "Esta grabación no tiene cámara. Graba con Pantalla + cámara para salir en el vídeo.", "Cet enregistrement n'a pas de caméra. Enregistrez avec Écran + caméra pour apparaître dans la vidéo.", "Diese Aufnahme hat keine Kamera. Nehmen Sie mit Bildschirm + Kamera auf, um selbst im Video zu sein.", "Esta gravação não tem câmera. Grave com Tela + câmera para aparecer no vídeo."],
  ["Record with camera", "Grabar con cámara", "Enregistrer avec la caméra", "Mit Kamera aufnehmen", "Gravar com câmera"],
  ["No camera", "Sin cámara", "Pas de caméra", "Keine Kamera", "Sem câmera"],
  ["Zoom", "Zoom", "Zoom", "Zoom", "Zoom"],
  ["Enable zooms", "Activar zooms", "Activer les zooms", "Zooms aktivieren", "Ativar zooms"],
  ["Zooms push in on part of the screen. Click one on the timeline to set how far and where.", "Los zooms acercan una parte de la pantalla. Haz clic en uno de la línea de tiempo para ajustar cuánto y dónde.", "Les zooms agrandissent une partie de l'écran. Cliquez sur un zoom de la timeline pour régler où et de combien.", "Zooms vergrößern einen Teil des Bildschirms. Klicken Sie in der Zeitleiste auf einen, um Stärke und Ort festzulegen.", "Os zooms aproximam parte da tela. Clique em um na linha do tempo para definir quanto e onde."],
  ["{n} zoom", "{n} zoom", "{n} zoom", "{n} Zoom", "{n} zoom"],
  ["{n} zooms", "{n} zooms", "{n} zooms", "{n} Zooms", "{n} zooms"],
  ["Audio", "Audio", "Son", "Ton", "Áudio"],
  ["Include sound", "Incluir sonido", "Inclure le son", "Ton einbeziehen", "Incluir som"],
  ["Volume", "Volumen", "Volume", "Lautstärke", "Volume"],
  ["Expand Frame", "Mostrar Marco", "Déplier Cadre", "Rahmen aufklappen", "Expandir Moldura"],
  ["Expand Camera", "Mostrar Cámara", "Déplier Caméra", "Kamera aufklappen", "Expandir Câmera"],
  ["Expand Zoom", "Mostrar Zoom", "Déplier Zoom", "Zoom aufklappen", "Expandir Zoom"],
  ["Expand Audio", "Mostrar Audio", "Déplier Son", "Ton aufklappen", "Expandir Áudio"],
  ["Expand {name}", "Mostrar {name}", "Déplier {name}", "{name} aufklappen", "Expandir {name}"],
  ["Collapse {name}", "Ocultar {name}", "Replier {name}", "{name} zuklappen", "Recolher {name}"],
  ["{name} background", "Fondo {name}", "Arrière-plan {name}", "Hintergrund {name}", "Fundo {name}"],

  // Studio: zoom and clip pages
  ["Look", "Aspecto", "Apparence", "Aussehen", "Aparência"],
  ["Target", "Objetivo", "Cible", "Ziel", "Alvo"],
  ["Zoom target", "Objetivo del zoom", "Cible du zoom", "Zoom-Ziel", "Alvo do zoom"],
  ["Drag the dot to the part of the screen to push in on. The box is what stays in view.", "Arrastra el punto a la parte de la pantalla que quieres acercar. El recuadro es lo que queda a la vista.", "Faites glisser le point sur la partie de l'écran à agrandir. Le cadre montre ce qui reste visible.", "Ziehen Sie den Punkt auf den Bereich, der vergrößert werden soll. Der Rahmen zeigt, was sichtbar bleibt.", "Arraste o ponto para a parte da tela a aproximar. A caixa é o que fica visível."],
  ["Amount", "Cantidad", "Intensité", "Stärke", "Intensidade"],
  ["Zoom amount", "Cantidad de zoom", "Intensité du zoom", "Zoom-Stärke", "Intensidade do zoom"],
  ["Remove zoom", "Quitar zoom", "Retirer le zoom", "Zoom entfernen", "Remover zoom"],
  ["Clip", "Clip", "Clip", "Clip", "Clipe"],
  ["Speed", "Velocidad", "Vitesse", "Geschwindigkeit", "Velocidade"],
  ["Speed up slow parts such as loading or typing. Sound speeds up with the clip and keeps its pitch.", "Acelera las partes lentas, como cargas o escritura. El sonido se acelera con el clip y mantiene su tono.", "Accélérez les passages lents, comme un chargement ou de la saisie. Le son accélère avec le clip et garde sa hauteur.", "Beschleunigen Sie langsame Stellen wie Laden oder Tippen. Der Ton wird mit beschleunigt und behält seine Tonhöhe.", "Acelere partes lentas, como carregamentos ou digitação. O som acelera com o clipe e mantém o tom."],
  ["Delete clip", "Eliminar clip", "Supprimer le clip", "Clip löschen", "Excluir clipe"],
  [" at {x}×", " a {x}×", " à {x}×", " mit {x}×", " a {x}×"],

  // Studio: export
  ["Export", "Exportar", "Exporter", "Exportieren", "Exportar"],
  ["Exported", "Exportado", "Exporté", "Exportiert", "Exportado"],
  ["Export settings", "Ajustes de exportación", "Réglages d'export", "Export-Einstellungen", "Configurações de exportação"],
  ["Format", "Formato", "Format", "Format", "Formato"],
  ["Resolution", "Resolución", "Résolution", "Auflösung", "Resolução"],
  ["Frame rate", "Fotogramas por segundo", "Images par seconde", "Bildrate", "Taxa de quadros"],
  ["Download original recording", "Descargar la grabación original", "Télécharger l'enregistrement d'origine", "Originalaufnahme herunterladen", "Baixar a gravação original"],
  ["Show in folder", "Mostrar en la carpeta", "Afficher dans le dossier", "Im Ordner zeigen", "Mostrar na pasta"],
  ["Show the exported file in its folder", "Mostrar el archivo exportado en su carpeta", "Afficher le fichier exporté dans son dossier", "Exportierte Datei im Ordner zeigen", "Mostrar o arquivo exportado na pasta"],
  ["Exporting…", "Exportando…", "Export…", "Wird exportiert…", "Exportando…"],
  ["Exporting {n}%", "Exportando {n} %", "Export {n} %", "Export {n} %", "Exportando {n}%"],
  ["{time} left", "Quedan {time}", "{time} restantes", "Noch {time}", "Faltam {time}"],
  ["{time} left · keep this tab open", "Quedan {time} · mantén esta pestaña abierta", "{time} restantes · gardez cet onglet ouvert", "Noch {time} · diesen Tab geöffnet lassen", "Faltam {time} · mantenha esta aba aberta"],
  ["Saved {name}", "Guardado {name}", "{name} enregistré", "{name} gespeichert", "{name} salvo"],
  ["Export cancelled", "Exportación cancelada", "Export annulé", "Export abgebrochen", "Exportação cancelada"],
  ["Export failed: {msg}. Try WebM or a lower resolution.", "La exportación falló: {msg}. Prueba WebM o una resolución más baja.", "L'export a échoué : {msg}. Essayez WebM ou une résolution plus basse.", "Export fehlgeschlagen: {msg}. Versuchen Sie WebM oder eine niedrigere Auflösung.", "A exportação falhou: {msg}. Tente WebM ou uma resolução menor."],

  // Right-click menu
  ["Add zoom at playhead", "Añadir zoom en el cabezal", "Ajouter un zoom à la tête de lecture", "Zoom am Abspielkopf hinzufügen", "Adicionar zoom no cursor"],
  ["Draw on page", "Dibujar en la página", "Dessiner sur la page", "Auf der Seite zeichnen", "Desenhar na página"],
  ["Blur on page", "Desenfocar en la página", "Flouter sur la page", "Auf der Seite verwischen", "Desfocar na página"],
  ["Draw", "Dibujar", "Dessiner", "Zeichnen", "Desenhar"],
  ["Blur", "Desenfocar", "Flou", "Weichzeichnen", "Desfoque"],
  ["Clicks and shortcuts in the tab are tracked for the Studio. Typing is never recorded.", "Los clics y atajos de la pestaña se registran para el Studio. Lo que escribes nunca se graba.", "Les clics et raccourcis de l'onglet sont suivis pour le Studio. La saisie n'est jamais enregistrée.", "Klicks und Tastenkürzel im Tab werden für das Studio erfasst. Tippen wird nie aufgezeichnet.", "Cliques e atalhos na aba são registrados para o Studio. O que você digita nunca é gravado."],
  ["That page doesn't allow drawing or blurring.", "Esa página no permite dibujar ni desenfocar.", "Cette page ne permet pas de dessiner ni de flouter.", "Diese Seite erlaubt weder Zeichnen noch Weichzeichnen.", "Essa página não permite desenhar nem desfocar."],
  ["Camera layout", "Diseño de cámara", "Disposition de la caméra", "Kamera-Layout", "Layout da câmera"],
  ["Text", "Texto", "Texte", "Text", "Texto"],
  ["Image or logo", "Imagen o logo", "Image ou logo", "Bild oder Logo", "Imagem ou logo"],
  ["Blur box", "Caja de desenfoque", "Zone floutée", "Weichzeichner-Feld", "Caixa de desfoque"],
  ["Pixelate", "Pixelar", "Pixeliser", "Verpixeln", "Pixelizar"],
  ["Your text", "Tu texto", "Votre texte", "Ihr Text", "Seu texto"],
  ["Type your text", "Escribe tu texto", "Saisissez votre texte", "Text eingeben", "Digite seu texto"],
  ["Style", "Estilo", "Style", "Stil", "Estilo"],
  ["Light", "Claro", "Clair", "Hell", "Claro"],
  ["Dark", "Oscuro", "Sombre", "Dunkel", "Escuro"],
  ["Blue", "Azul", "Bleu", "Blau", "Azul"],
  ["Title", "Título", "Titre", "Titel", "Título"],
  ["Animation", "Animación", "Animation", "Animation", "Animação"],
  ["Fade", "Fundido", "Fondu", "Einblenden", "Esmaecer"],
  ["Pop", "Rebote", "Pop", "Pop", "Pop"],
  ["Slide", "Deslizar", "Glisser", "Schieben", "Deslizar"],
  ["None", "Ninguna", "Aucune", "Keine", "Nenhuma"],
  ["Remove", "Quitar", "Retirer", "Entfernen", "Remover"],
  ["Replace image", "Cambiar imagen", "Remplacer l'image", "Bild ersetzen", "Trocar imagem"],
  ["Opacity", "Opacidad", "Opacité", "Deckkraft", "Opacidade"],
  ["Strength", "Intensidad", "Intensité", "Stärke", "Intensidade"],
  ["Drag it on the video to move it; drag the corner square to resize.", "Arrástralo sobre el vídeo para moverlo; arrastra el cuadrado de la esquina para cambiar su tamaño.", "Faites-le glisser sur la vidéo pour le déplacer ; tirez le carré du coin pour le redimensionner.", "Auf dem Video ziehen, um es zu verschieben; am Eckquadrat ziehen, um die Größe zu ändern.", "Arraste no vídeo para mover; arraste o quadrado do canto para redimensionar."],
  ["Drag the box on the video over what to hide; drag the corner square to resize. It stays put when you zoom.", "Arrastra la caja sobre lo que quieras ocultar; arrastra el cuadrado de la esquina para cambiar su tamaño. Se mantiene en su sitio al hacer zoom.", "Placez la zone sur ce qu'il faut cacher ; tirez le carré du coin pour la redimensionner. Elle reste en place quand vous zoomez.", "Das Feld über das ziehen, was verborgen werden soll; am Eckquadrat ziehen, um die Größe zu ändern. Beim Zoomen bleibt es an seinem Platz.", "Arraste a caixa sobre o que quer esconder; arraste o quadrado do canto para redimensionar. Ela fica no lugar quando você dá zoom."],
  ["For this part of the video the camera switches to:", "En esta parte del vídeo la cámara cambia a:", "Pour ce passage, la caméra passe en :", "In diesem Teil des Videos wechselt die Kamera zu:", "Nesta parte do vídeo a câmera muda para:"],
  ["Hide camera", "Ocultar cámara", "Masquer la caméra", "Kamera ausblenden", "Ocultar câmera"],
  ["It blends in and out of the main layout. Drag the block's edges to change when.", "Entra y sale del diseño principal con un fundido. Arrastra los bordes del bloque para cambiar cuándo.", "Elle se fond avec la disposition principale. Tirez les bords du bloc pour changer le moment.", "Es blendet vom Hauptlayout über und zurück. Ziehen Sie die Ränder des Blocks, um den Zeitpunkt zu ändern.", "Entra e sai do layout principal com uma transição. Arraste as bordas do bloco para mudar quando."],
  ["Remove layout change", "Quitar cambio de diseño", "Retirer le changement", "Layout-Wechsel entfernen", "Remover mudança de layout"],
  ["Cuts", "Cortes", "Coupes", "Schnitte", "Cortes"],
  ["Each cut between clips fades out to the background and back in.", "Cada corte entre clips se funde con el fondo y vuelve.", "Chaque coupe entre les clips passe par un fondu vers l'arrière-plan.", "Jeder Schnitt zwischen Clips blendet zum Hintergrund und zurück.", "Cada corte entre clipes esmaece para o fundo e volta."],
  ["Length", "Duración", "Durée", "Länge", "Duração"],
  ["Clicks and keys", "Clics y teclas", "Clics et touches", "Klicks und Tasten", "Cliques e teclas"],
  ["Click ripples", "Ondas al hacer clic", "Ondes de clic", "Klick-Wellen", "Ondas de clique"],
  ["Cursor highlight", "Resaltar cursor", "Mise en évidence du curseur", "Cursor hervorheben", "Destacar cursor"],
  ["Keyboard shortcuts on screen", "Atajos de teclado en pantalla", "Raccourcis clavier à l'écran", "Tastenkürzel einblenden", "Atalhos de teclado na tela"],
  ["Auto zoom on clicks", "Zoom automático en los clics", "Zoom auto sur les clics", "Auto-Zoom bei Klicks", "Zoom automático nos cliques"],
  ["Redo auto zoom ({n})", "Rehacer zoom automático ({n})", "Refaire le zoom auto ({n})", "Auto-Zoom neu ({n})", "Refazer zoom automático ({n})"],
  ["Follow the cursor", "Seguir el cursor", "Suivre le curseur", "Dem Cursor folgen", "Seguir o cursor"],
  ["{n} click", "{n} clic", "{n} clic", "{n} Klick", "{n} clique"],
  ["{n} clicks", "{n} clics", "{n} clics", "{n} Klicks", "{n} cliques"],
  ["{n} shortcut", "{n} atajo", "{n} raccourci", "{n} Tastenkürzel", "{n} atalho"],
  ["{n} shortcuts", "{n} atajos", "{n} raccourcis", "{n} Tastenkürzel", "{n} atalhos"],
  ["Recorded in the tab: {clicks} and {keys}. Typing is never recorded.", "Registrado en la pestaña: {clicks} y {keys}. Lo que escribes nunca se graba.", "Suivi dans l'onglet : {clicks} et {keys}. La saisie n'est jamais enregistrée.", "Im Tab erfasst: {clicks} und {keys}. Tippen wird nie aufgezeichnet.", "Registrado na aba: {clicks} e {keys}. O que você digita nunca é gravado."],
  ["Use this look for new recordings", "Usar este aspecto en las nuevas grabaciones", "Utiliser ce style pour les nouveaux enregistrements", "Diesen Look für neue Aufnahmen verwenden", "Usar este visual nas novas gravações"],
  ["Your own image", "Tu propia imagen", "Votre image", "Eigenes Bild", "Sua própria imagem"],
  ["Use your own image as the background", "Usar tu propia imagen como fondo", "Utiliser votre image comme arrière-plan", "Eigenes Bild als Hintergrund verwenden", "Usar sua imagem como fundo"],
  ["Add text at playhead", "Añadir texto en el cabezal", "Ajouter du texte à la tête de lecture", "Text am Abspielkopf hinzufügen", "Adicionar texto no cursor de reprodução"],
  ["Add blur box at playhead", "Añadir caja de desenfoque en el cabezal", "Ajouter une zone floutée à la tête de lecture", "Weichzeichner am Abspielkopf hinzufügen", "Adicionar desfoque no cursor de reprodução"],
  ["Change camera layout here", "Cambiar el diseño de cámara aquí", "Changer la disposition de la caméra ici", "Kamera-Layout hier ändern", "Mudar o layout da câmera aqui"],
  ["Change the camera layout for part of the video: Add, then Camera layout", "Cambia el diseño de cámara en parte del vídeo: Añadir y luego Diseño de cámara", "Changez la disposition de la caméra sur un passage : Ajouter, puis Disposition de la caméra", "Kamera-Layout für einen Teil ändern: Hinzufügen, dann Kamera-Layout", "Mude o layout da câmera em parte do vídeo: Adicionar e depois Layout da câmera"],
  ["Add text, an image or a blur box at the playhead (T)", "Añade texto, una imagen o una caja de desenfoque en el cabezal (T)", "Ajoutez du texte, une image ou une zone floutée à la tête de lecture (T)", "Text, Bild oder Weichzeichner am Abspielkopf hinzufügen (T)", "Adicione texto, imagem ou desfoque no cursor de reprodução (T)"],
  ["Sound on: click to turn it off", "Sonido activado: haz clic para desactivarlo", "Son activé : cliquez pour le couper", "Ton an: zum Ausschalten klicken", "Som ligado: clique para desligar"],
  ["Sound off: click to turn it on", "Sonido desactivado: haz clic para activarlo", "Son coupé : cliquez pour l'activer", "Ton aus: zum Einschalten klicken", "Som desligado: clique para ligar"],
  ["Video on: click to turn it off", "Vídeo activado: haz clic para ocultarlo", "Vidéo affichée : cliquez pour la masquer", "Video an: zum Ausblenden klicken", "Vídeo ligado: clique para ocultar"],
  ["Video off: click to turn it on", "Vídeo oculto: haz clic para mostrarlo", "Vidéo masquée : cliquez pour l'afficher", "Video aus: zum Einblenden klicken", "Vídeo oculto: clique para mostrar"],
  ["Sound of clip {n}", "Sonido del clip {n}", "Son du clip {n}", "Ton von Clip {n}", "Som do clipe {n}"],
  ["Name your video", "Pon nombre al vídeo", "Nommez votre vidéo", "Video benennen", "Dê um nome ao vídeo"],
  ["Your video is ready", "Tu vídeo está listo", "Votre vidéo est prête", "Ihr Video ist fertig", "Seu vídeo está pronto"],
  ["Name the file. It's saved to your Downloads folder.", "Ponle nombre al archivo. Se guarda en tu carpeta de descargas.", "Nommez le fichier. Il est enregistré dans votre dossier Téléchargements.", "Benennen Sie die Datei. Sie wird im Download-Ordner gespeichert.", "Dê um nome ao arquivo. Ele é salvo na sua pasta de downloads."],
  ["Ask for a name every time", "Preguntar el nombre cada vez", "Demander un nom à chaque fois", "Jedes Mal nach einem Namen fragen", "Perguntar o nome sempre"],
  ["Ask for a file name", "Preguntar el nombre del archivo", "Demander le nom du fichier", "Nach Dateinamen fragen", "Perguntar o nome do arquivo"],
  ["Don't save", "No guardar", "Ne pas enregistrer", "Nicht speichern", "Não salvar"],
  ["Save", "Guardar", "Enregistrer", "Speichern", "Salvar"],
  ["Export not saved", "Exportación no guardada", "Export non enregistré", "Export nicht gespeichert", "Exportação não salva"],
  ["Ready to save", "Listo para guardar", "Prêt à enregistrer", "Bereit zum Speichern", "Pronto para salvar"],
  ["My recordings", "Mis grabaciones", "Mes enregistrements", "Meine Aufnahmen", "Minhas gravações"],
  ["How it works", "Cómo funciona", "Comment ça marche", "So funktioniert's", "Como funciona"],
  ["Export your video", "Exporta tu vídeo", "Exporter votre vidéo", "Video exportieren", "Exporte seu vídeo"],
  ["Exporting your video", "Exportando tu vídeo", "Export de votre vidéo", "Video wird exportiert", "Exportando seu vídeo"],
  ["File name", "Nombre del archivo", "Nom du fichier", "Dateiname", "Nome do arquivo"],
  ["Show these options every time", "Mostrar estas opciones siempre", "Afficher ces options à chaque fois", "Diese Optionen jedes Mal zeigen", "Mostrar estas opções sempre"],
  ["Show export options first", "Mostrar antes las opciones de exportación", "Afficher d'abord les options d'export", "Zuerst Exportoptionen zeigen", "Mostrar antes as opções de exportação"],
  ["Cancel export", "Cancelar exportación", "Annuler l'export", "Export abbrechen", "Cancelar exportação"],
  ["Done", "Listo", "Terminé", "Fertig", "Concluir"],
  ["{w} × {h} · {time} · about {mb} MB", "{w} × {h} · {time} · unos {mb} MB", "{w} × {h} · {time} · environ {mb} Mo", "{w} × {h} · {time} · etwa {mb} MB", "{w} × {h} · {time} · cerca de {mb} MB"],
  ["Step {n} of {total}", "Paso {n} de {total}", "Étape {n} sur {total}", "Schritt {n} von {total}", "Passo {n} de {total}"],
  ["Previous", "Anterior", "Précédent", "Zurück", "Anterior"],
  ["Next", "Siguiente", "Suivant", "Weiter", "Próximo"],
  ["Your video", "Tu vídeo", "Votre vidéo", "Ihr Video", "Seu vídeo"],
  ["This is exactly what you'll export. Drag text and images around right here, and press Space to play.", "Esto es exactamente lo que vas a exportar. Arrastra aquí textos e imágenes y pulsa Espacio para reproducir.", "C'est exactement ce que vous allez exporter. Déplacez textes et images ici, et appuyez sur Espace pour lire.", "Genau das wird exportiert. Text und Bilder hier verschieben, mit der Leertaste abspielen.", "É exatamente isso que você vai exportar. Arraste textos e imagens aqui e aperte Espaço para reproduzir."],
  ["Play and jump", "Reproducir y saltar", "Lire et sauter", "Abspielen und springen", "Reproduzir e pular"],
  ["Play, pause, or jump to the start or end. The arrow keys move the playhead a tenth of a second; with Shift, a whole second.", "Reproduce, pausa o salta al inicio o al final. Las flechas mueven el cabezal una décima de segundo; con Mayús, un segundo.", "Lisez, mettez en pause ou allez au début ou à la fin. Les flèches déplacent la tête de lecture d'un dixième de seconde ; avec Maj, d'une seconde.", "Abspielen, pausieren oder zum Anfang oder Ende springen. Die Pfeiltasten bewegen den Abspielkopf um eine Zehntelsekunde, mit Umschalt um eine Sekunde.", "Reproduza, pause ou vá ao início ou ao fim. As setas movem o cursor um décimo de segundo; com Shift, um segundo."],
  ["Your recording", "Tu grabación", "Votre enregistrement", "Ihre Aufnahme", "Sua gravação"],
  ["Drag either end of a clip to trim it. Press S to split at the playhead, and click a clip to speed it up or delete it. The eye hides the video.", "Arrastra un extremo del clip para recortarlo. Pulsa S para dividir en el cabezal y haz clic en un clip para acelerarlo o borrarlo. El ojo oculta el vídeo.", "Tirez un bord du clip pour le couper. Appuyez sur S pour scinder à la tête de lecture, et cliquez un clip pour l'accélérer ou le supprimer. L'œil masque la vidéo.", "Ziehen Sie ein Clip-Ende, um zu kürzen. S teilt am Abspielkopf; ein Klick auf einen Clip beschleunigt oder löscht ihn. Das Auge blendet das Video aus.", "Arraste uma ponta do clipe para cortar. Aperte S para dividir no cursor e clique num clipe para acelerar ou apagar. O olho oculta o vídeo."],
  ["The sound has its own lane, so you can see where people talk. Its eye turns the sound off or on for the whole video.", "El sonido tiene su propio carril, así ves dónde se habla. Su ojo activa o desactiva el sonido de todo el vídeo.", "Le son a sa propre piste, pour voir où l'on parle. Son œil coupe ou rétablit le son de toute la vidéo.", "Der Ton hat eine eigene Spur, so sehen Sie, wo gesprochen wird. Sein Auge schaltet den Ton des ganzen Videos aus oder ein.", "O som tem sua própria faixa, para ver onde há fala. O olho liga ou desliga o som do vídeo inteiro."],
  ["Press Z to zoom in at the playhead, then click the zoom to aim it. Recorded a tab? Auto zoom places them where you clicked.", "Pulsa Z para hacer zoom en el cabezal y haz clic en el zoom para apuntarlo. ¿Grabaste una pestaña? El zoom automático los pone donde hiciste clic.", "Appuyez sur Z pour zoomer à la tête de lecture, puis cliquez le zoom pour le viser. Onglet enregistré ? Le zoom auto les place là où vous avez cliqué.", "Mit Z am Abspielkopf zoomen, dann den Zoom anklicken, um ihn auszurichten. Einen Tab aufgenommen? Auto-Zoom setzt sie dorthin, wo Sie geklickt haben.", "Aperte Z para dar zoom no cursor e clique no zoom para mirar. Gravou uma aba? O zoom automático os coloca onde você clicou."],
  ["Switch the camera for part of the video: a full-camera intro, a bubble, a split, or hide it.", "Cambia la cámara en parte del vídeo: una intro a pantalla completa, una burbuja, pantalla dividida u ocultarla.", "Changez la caméra sur un passage : intro plein cadre, bulle, écran partagé, ou masquée.", "Wechseln Sie die Kamera für einen Teil: Vollbild-Intro, Blase, geteilt oder ausgeblendet.", "Mude a câmera em parte do vídeo: abertura em tela cheia, bolha, dividida ou oculta."],
  ["Press T for text, or use Add for an image, a logo or a blur box over something private.", "Pulsa T para texto, o usa Añadir para una imagen, un logo o una caja de desenfoque sobre algo privado.", "Appuyez sur T pour du texte, ou utilisez Ajouter pour une image, un logo ou une zone floutée.", "T für Text, oder Hinzufügen für Bild, Logo oder einen Weichzeichner über Privates.", "Aperte T para texto, ou use Adicionar para imagem, logo ou desfoque sobre algo privado."],
  ["Edit tools", "Herramientas de edición", "Outils d'édition", "Bearbeitungswerkzeuge", "Ferramentas de edição"],
  ["Split, delete, undo and redo. Everything is saved on this device as you go.", "Dividir, borrar, deshacer y rehacer. Todo se guarda en este dispositivo sobre la marcha.", "Scinder, supprimer, annuler et rétablir. Tout est enregistré sur cet appareil au fur et à mesure.", "Teilen, löschen, rückgängig, wiederholen. Alles wird laufend auf diesem Gerät gespeichert.", "Dividir, apagar, desfazer e refazer. Tudo é salvo neste dispositivo enquanto você edita."],
  ["Everything you can put on the timeline: zooms, camera layouts, text, images and blur boxes.", "Todo lo que puedes poner en la línea de tiempo: zooms, diseños de cámara, texto, imágenes y cajas de desenfoque.", "Tout ce que vous pouvez placer sur la timeline : zooms, dispositions caméra, texte, images et zones floutées.", "Alles für die Zeitleiste: Zooms, Kamera-Layouts, Text, Bilder und Weichzeichner.", "Tudo o que dá para pôr na linha do tempo: zooms, layouts de câmera, texto, imagens e desfoques."],
  ["The look", "El aspecto", "Le style", "Der Look", "O visual"],
  ["Styles, canvas size, background, padding, corners, shadow, camera, clicks and keys, fades and sound. Changes show on the video straight away.", "Estilos, tamaño, fondo, márgenes, esquinas, sombra, cámara, clics y teclas, fundidos y sonido. Los cambios se ven al instante.", "Styles, format, arrière-plan, marges, coins, ombre, caméra, clics et touches, fondus et son. Les changements s'affichent tout de suite.", "Stile, Format, Hintergrund, Abstand, Ecken, Schatten, Kamera, Klicks und Tasten, Übergänge und Ton. Änderungen sind sofort sichtbar.", "Estilos, tamanho, fundo, margem, cantos, sombra, câmera, cliques e teclas, transições e som. As mudanças aparecem na hora."],
  ["Name the file, pick the format, resolution and frame rate, and save an MP4 or WebM. It's made on your device.", "Pon nombre al archivo, elige formato, resolución y fotogramas, y guarda un MP4 o WebM. Se crea en tu dispositivo.", "Nommez le fichier, choisissez format, résolution et cadence, et enregistrez un MP4 ou WebM. Créé sur votre appareil.", "Datei benennen, Format, Auflösung und Bildrate wählen und als MP4 oder WebM speichern. Entsteht auf Ihrem Gerät.", "Dê nome ao arquivo, escolha formato, resolução e quadros, e salve um MP4 ou WebM. É feito no seu dispositivo."],
  ["A short tour of the Video Studio", "Un breve recorrido por Video Studio", "Une courte visite du Video Studio", "Eine kurze Tour durch das Video Studio", "Um tour rápido pelo Video Studio"],
];

const COL: Record<Lang, number> = { es: 1, fr: 2, de: 3, pt: 4 };
let table: Map<string, string> | null = null;
let lang: Lang | null = null;

function pick(setting: string | undefined): Lang | null {
  const code = (!setting || setting === "system" ? navigator.language || "en" : setting).slice(0, 2).toLowerCase();
  return code in COL ? (code as Lang) : null;
}

/** Load the language from GoFully's setting. English needs no table. */
export async function loadVideoLanguage(): Promise<void> {
  let setting: string | undefined;
  try { setting = ((await chrome.storage.sync.get("settings")).settings as { language?: string } | undefined)?.language; } catch { /* default */ }
  lang = pick(setting);
  table = lang ? new Map(ROWS.map((r) => [r[0], r[COL[lang!]]])) : null;
}

/** Translate one English string, filling {placeholders}. */
export function tr(en: string, vars?: Record<string, string | number>): string {
  let s = table?.get(en) ?? en;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}

const ATTRS = ["title", "aria-label", "placeholder"];

function translateNode(n: Node): void {
  if (!table) return;
  if (n.nodeType === Node.TEXT_NODE) {
    const raw = n.textContent || "";
    const key = raw.trim().replace(/\s+/g, " ");
    const hit = key && table.get(key);
    if (hit && hit !== key) n.textContent = raw.replace(raw.trim(), hit);
    return;
  }
  if (n.nodeType !== Node.ELEMENT_NODE) return;
  const el = n as Element;
  if (el.localName === "script" || el.localName === "style" || el.localName === "svg") return;
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    const hit = v && table.get(v.trim());
    if (hit && hit !== v) el.setAttribute(a, hit);
  }
  for (const c of el.childNodes) translateNode(c);
}

/** Translate the page (or one part of it) now, then keep translating text added later. */
export async function translatePage(root: Element = document.body, doc: Document = document): Promise<void> {
  await loadVideoLanguage();
  if (!table) return;
  document.documentElement.lang = lang!;
  if (doc.title && table.has(doc.title)) doc.title = table.get(doc.title)!;
  translateNode(root);
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === "childList") m.addedNodes.forEach(translateNode);
      else if (m.type === "characterData") translateNode(m.target);
      else if (m.type === "attributes" && m.target instanceof Element) {
        const v = m.target.getAttribute(m.attributeName!);
        const hit = v && table!.get(v.trim());
        if (hit && hit !== v) m.target.setAttribute(m.attributeName!, hit);
      }
    }
  }).observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
