import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF9F5" },
  content: { padding: 20 },
  title: { fontSize: 26, fontWeight: "800", color: "#594438", marginBottom: 16 },
  error: { color: "#D04444", marginBottom: 12 },

  dayCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#F0E5DD",
    marginBottom: 14,
    overflow: "hidden",
  },
  dayTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#80513D",
    padding: 12,
    backgroundColor: "#FBF3EE",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F5EDE7",
  },
  headerRow: {
    flexDirection: "row",
    paddingVertical: 8,
  },
  catCell: {
    width: 80,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontWeight: "600",
    color: "#594438",
  },
  headerText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#A58B7C",
  },
  mealCell: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
  },
  actualText: {
    fontSize: 16,
    fontWeight: "700",
  },
  expectedText: {
    fontSize: 11,
    color: "#A58B7C",
    marginTop: 2,
  },
  note: { fontSize: 12, color: "#A58B7C", marginTop: 4 },
});
