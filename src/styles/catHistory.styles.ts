import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: "#FFF9F5",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#49352D",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#49352D",
    marginTop: 18,
    marginBottom: 8,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#F0E3DC",
    padding: 14,
    marginBottom: 12,
    gap: 8,
  },
  label: {
    fontSize: 13,
    color: "#927B70",
    marginTop: 4,
  },
  input: {
    backgroundColor: "#FFF9F5",
    borderWidth: 1,
    borderColor: "#E8D8CE",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#49352D",
  },
  inputRow: {
    flexDirection: "row",
    gap: 10,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E8D8CE",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipSelected: {
    backgroundColor: "#B77B61",
    borderColor: "#B77B61",
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#49352D",
  },
  chipTextSelected: {
    color: "#FFFFFF",
  },
  row: {
    borderTopWidth: 1,
    borderTopColor: "#F0E3DC",
    paddingTop: 10,
    gap: 6,
  },
  rowHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#49352D",
    flexShrink: 1,
  },
  rowDate: {
    fontSize: 12,
    color: "#A18D82",
  },
  rowText: {
    fontSize: 14,
    color: "#49352D",
  },
  rowActions: {
    flexDirection: "row",
    gap: 16,
    marginTop: 4,
  },
  editText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#B36B4D",
  },
  deleteText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#C0392B",
  },
  button: {
    backgroundColor: "#B77B61",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  cancelButton: {
    backgroundColor: "#8B7161",
  },
  helper: {
    fontSize: 12,
    color: "#A18D82",
  },
  empty: {
    fontSize: 13,
    color: "#A18D82",
    paddingVertical: 8,
  },
  diffUp: {
    color: "#3B9B5A",
    fontWeight: "700",
  },
  diffDown: {
    color: "#D04444",
    fontWeight: "700",
  },
  feedingRow: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F0E3DC",
    paddingVertical: 8,
  },
  feedingDate: {
    width: 90,
    fontSize: 13,
    color: "#A18D82",
  },
  feedingCell: {
    flex: 1,
    alignItems: "center",
  },
  feedingActual: {
    fontSize: 16,
    fontWeight: "700",
  },
  feedingExpected: {
    fontSize: 11,
    color: "#A18D82",
  },
  feedingHeader: {
    flexDirection: "row",
    paddingBottom: 6,
  },
  feedingHeaderText: {
    flex: 1,
    textAlign: "center",
    fontSize: 12,
    fontWeight: "700",
    color: "#A18D82",
  },
  errorCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5A49A",
    padding: 14,
    marginBottom: 12,
    gap: 12,
  },
  errorText: {
    color: "#C0392B",
    flex: 1,
  },
  closeText: {
    color: "#B36B4D",
    fontWeight: "700",
  },
  message: {
    color: "#3E7D4F",
    fontWeight: "700",
    marginBottom: 12,
  },
  flexOne: {
    flex: 1,
    minWidth: 0,
  },
  multiline: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  photo: {
    width: 120,
    height: 120,
    borderRadius: 10,
  },
});
