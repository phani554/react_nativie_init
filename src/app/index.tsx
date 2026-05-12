import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState } from "react";
import {
  StyleSheet,
  Switch,
  Text,
  View,
  useColorScheme,
  FlatList,
  TextInput,
  Pressable,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
  ImageBackground,
  ScrollView,
} from "react-native";
import {
  SafeAreaView,
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import notesData from "./data";
import * as ScreenOrientation from "expo-screen-orientation";

const themes = {
  light: {
    background: "#F4F6FA",
    card: "#FFFFFF",
    cardPressed: "#ECEFF5",
    text: "#1A1A1A",
    subtext: "#666666",
    accent: "#6C63FF",
    border: "#E2E8F0",
    mutedCard: "#F8FAFC",
    chip: "#EEF1F7",
    chipText: "#394150",
  },
  dark: {
    background: "#0F1115",
    card: "#1A1E27",
    cardPressed: "#232836",
    text: "#FFFFFF",
    subtext: "#AAB3C5",
    accent: "#9D97FF",
    border: "#2A2F3A",
    mutedCard: "#171A21",
    chip: "#222633",
    chipText: "#D5DAE6",
  },
};
interface item {id: any; title: string; content: string; date: string;}
export default function App() {
  return (
    <SafeAreaProvider>
      <HomeScreen />
    </SafeAreaProvider>
  );
}

const HomeScreen = () => {
  const systemScheme = useColorScheme(); // "light" or "dark"
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const [manualDark, setManualDark] = useState(null);
  const [layoutMode, setLayoutMode] = useState("auto"); // auto | portrait | landscape
  const [search, setSearch] = useState("");
  const [screen, setScreen] = useState("list"); // list | editor

  // Notes update properly because they live in state, not in a static file only
  const [notes, setNotes] = useState(notesData);

  const [selectedId, setSelectedId] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const isDark =
    manualDark !== null ? manualDark : systemScheme === "dark";

  const theme = isDark ? themes.dark : themes.light;

  // Force portrait / landscape if selected, otherwise follow device dimensions
  const isLandscape =
    layoutMode === "auto"
      ? width > height
      : layoutMode === "landscape";

  const isTablet = width >= 768;

  const lockLandscape = async () => {
    await ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.LANDSCAPE
    );

    setLayoutMode("landscape");
  };

  const lockPortrait = async () => {
    await ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.PORTRAIT
    );

    setLayoutMode("portrait");
  };

  const unlockOrientation = async () => {
    await ScreenOrientation.unlockAsync();

    setLayoutMode("auto");
  };

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return notes;

    return notes.filter((item) => {
      return (
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q)
      );
    });
  }, [search, notes]);

  const formatNow = () => {
    const now = new Date();

    const date = now.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });

    const time = now.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });

    return `${date} • ${time}`;
  };

  const openEditor = (item: item | null = null) => {
    if (item) {
      setSelectedId(item.id);
      setTitle(item.title);
      setContent(item.content);
    } else {
      setSelectedId(null);
      setTitle("");
      setContent("");
    }
    setScreen("editor");
  };

  const saveNote = () => {
    const cleanTitle = title.trim();
    const cleanContent = content.trim();

    if (!cleanTitle || !cleanContent) return;

    const payload = {
      id: selectedId ?? String(Date.now()),
      title: cleanTitle,
      content: cleanContent,
      date: formatNow(),
    };

    if (selectedId) {
      setNotes((prev) =>
        prev.map((note) => (note.id === selectedId ? payload : note))
      );
    } else {
      setNotes((prev) => [payload, ...prev]);
    }

    setScreen("list");
    setSelectedId(null);
    setTitle("");
    setContent("");
  };

  const renderNote = ({ item }: { item: item }) => {
    return (
      <Pressable
        onPress={() => openEditor(item)}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: pressed ? theme.cardPressed : theme.card,
            borderColor: theme.border,
          },
        ]}
      >
        <Text style={[styles.noteTitle, { color: theme.text }]}>
          {item.title}
        </Text>

        <Text
          style={[styles.notePreview, { color: theme.subtext }]}
          numberOfLines={2}
        >
          {item.content}
        </Text>

        <Text style={[styles.noteDate, { color: theme.subtext }]}>
          {item.date }
        </Text>
      </Pressable>
    );
  };

  const forceButtonStyle = (active: boolean) => [
    styles.forceButton,
    {
      backgroundColor: active ? theme.accent : theme.chip,
    },
  ];

  const forceButtonTextStyle = (active: boolean) => [
    styles.forceButtonText,
    {
      color: active ? "#FFFFFF" : theme.chipText,
    },
  ];

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: theme.background, paddingTop: Math.max(insets.top, 8) },
      ]}
      edges={["top", "left", "right", "bottom"]}
    >
      <StatusBar style={isDark ? "light" : "dark"} />

      {screen === "list" ? (
        <View style={styles.page}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTextBlock}>
              <Text style={[styles.title, { color: theme.text }]}>
                Notes
              </Text>
              <Text style={[styles.subtitle, { color: theme.subtext }]}>
                Clean, responsive, and easy to edit.
              </Text>
            </View>

            {/* Dark / Light toggle using Switch */}
            <View style={styles.themeRow}>
              <Text style={[styles.themeText, { color: theme.subtext }]}>
                {isDark ? "Dark" : "Light"}
              </Text>
              <Switch
                value={manualDark ?? systemScheme === "dark"}
                onValueChange={setManualDark}
                trackColor={{ false: "#D1D5DB", true: theme.accent }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          {/* Layout mode controls */}
          <View style={styles.modeRow}>
            <Pressable
              onPress={unlockOrientation}
              style={forceButtonStyle(layoutMode === "auto")}
            >
              <Text style={forceButtonTextStyle(layoutMode === "auto")}>
                Auto
              </Text>
            </Pressable>

            <Pressable
              onPress={lockPortrait}
              style={forceButtonStyle(layoutMode === "portrait")}
            >
              <Text style={forceButtonTextStyle(layoutMode === "portrait")}>
                Portrait
              </Text>
            </Pressable>

            <Pressable
              onPress={lockLandscape}
              style={forceButtonStyle(layoutMode === "landscape")}
            >
              <Text style={forceButtonTextStyle(layoutMode === "landscape")}>
                Landscape
              </Text>
            </Pressable>
          </View>

          {/* Search */}
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search notes..."
            placeholderTextColor={theme.subtext}
            style={[
              styles.searchInput,
              {
                backgroundColor: theme.card,
                color: theme.text,
                borderColor: theme.border,
              },
            ]}
          />

          {/* Notes list */}
          <FlatList
            key={isLandscape ? "landscape" : "portrait"}
            data={filteredNotes}
            keyExtractor={(item) => item.id}
            renderItem={renderNote}
            showsVerticalScrollIndicator={false}
            numColumns={isLandscape ? 2 : 1}
            columnWrapperStyle={
              isLandscape ? { 
                justifyContent: "space-between",
                gap: 12,
                marginBottom: 12, } : null
            }
            ItemSeparatorComponent={
              !isLandscape
              ? () => <View style={{ height: 12 }} />
              : null
        }
            contentContainerStyle={[
              styles.listContent,
              {
                paddingBottom: 120 + insets.bottom,
              },
            ]}
            
          />

          {/* Floating add button */}
          <Pressable
            onPress={() => openEditor(null)}
            hitSlop={{ top: 16, bottom: 16, left: 16, right: 16 }}
            style={({ pressed }) => [
              styles.fab,
              {
                backgroundColor: pressed ? "#5D46D1" : theme.accent,
                bottom: insets.bottom + 18,
              },
            ]}
          >
            <Text style={styles.fabText}>+</Text>
          </Pressable>
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.editorScroll,
              { paddingBottom: insets.bottom + 20 },
            ]}
          >
            <ImageBackground
              source={{
                uri: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
              }}
              style={[
                styles.imageHeader,
                { height: isLandscape ? 180 : 240 },
              ]}
              imageStyle={styles.imageRadius}
            >
              <View style={styles.imageOverlay} />

              <View style={styles.editorTopRow}>
                <Pressable
                  onPress={() => setScreen("list")}
                  style={({ pressed }) => [
                    styles.headerButton,
                    {
                      backgroundColor: pressed
                        ? theme.cardPressed
                        : "rgba(255,255,255,0.88)",
                    },
                  ]}
                >
                  <Text style={styles.headerButtonText}>← Back</Text>
                </Pressable>

                <Pressable
                  onPress={saveNote}
                  style={({ pressed }) => [
                    styles.saveButton,
                    {
                      backgroundColor: pressed ? "#5D46D1" : theme.accent,
                    },
                  ]}
                >
                  <Text style={styles.saveButtonText}>Save</Text>
                </Pressable>
              </View>
            </ImageBackground>

            <View
              style={[
                styles.editorBody,
                {
                  paddingHorizontal: isTablet ? 28 : 18,
                  backgroundColor: theme.background,
                },
              ]}
            >
              <Text style={[styles.label, { color: theme.text }]}>Title</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Enter note title..."
                placeholderTextColor={theme.subtext}
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.card,
                    color: theme.text,
                    borderColor: theme.border,
                  },
                ]}
              />

              <Text style={[styles.label, { color: theme.text }]}>Content</Text>
              <TextInput
                value={content}
                onChangeText={setContent}
                placeholder="Start writing your note..."
                placeholderTextColor={theme.subtext}
                multiline
                textAlignVertical="top"
                style={[
                  styles.textArea,
                  {
                    backgroundColor: theme.card,
                    color: theme.text,
                    borderColor: theme.border,
                    minHeight: isLandscape ? 220 : 340,
                  },
                ]}
              />

              <Text style={[styles.helperText, { color: theme.subtext }]}>
                Your note will update in the list after Save.
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  page: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
    gap: 12,
  },
  headerTextBlock: {
    flex: 1,
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 18,
  },

  themeRow: {
    alignItems: "flex-end",
    gap: 6,
    paddingTop: 6,
  },
  themeText: {
    fontSize: 12,
    fontWeight: "600",
  },

  modeRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  forceButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  forceButtonText: {
    fontSize: 12,
    fontWeight: "700",
  },

  searchInput: {
    height: 52,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    marginBottom: 14,
    fontSize: 16,
  },

  listContent: {
    paddingBottom: 120,
  },

  card: {
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
  },
  notePreview: {
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 12,
  },
  noteDate: {
    fontSize: 12,
    fontWeight: "500",
  },

  fab: {
    position: "absolute",
    right: 16,
    width: 62,
    height: 62,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  fabText: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "300",
    marginTop: -2,
  },

  editorScroll: {
    flexGrow: 1,
  },
  imageHeader: {
    width: "100%",
    justifyContent: "flex-start",
  },
  imageRadius: {
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.12)",
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  editorTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 12,
    zIndex: 1,
  },
  headerButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
  },
  headerButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  saveButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 14,
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  editorBody: {
    flex: 1,
    paddingTop: 18,
    paddingBottom: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 10,
    marginTop: 8,
  },
  input: {
    height: 56,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 18,
  },
  textArea: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 14,
    fontSize: 16,
    lineHeight: 22,
  },
  helperText: {
    marginTop: 14,
    fontSize: 12,
    lineHeight: 18,
  },
});