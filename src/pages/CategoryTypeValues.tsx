import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Edit2, Plus, Save, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import AppHeader from "@/components/AppHeader";

type TypeCategory = {
  id: number;
  category_name: string;
};

type TypeValue = {
  id: number;
  name: string;
  category_id: number;
};

const CategoryTypeValues = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [newValue, setNewValue] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");

  const { data: categories, isLoading: isCategoriesLoading } = useQuery({
    queryKey: ["type_category"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("type_category")
        .select("id, category_name")
        .order("category_name");

      if (error) throw error;
      return data as TypeCategory[];
    },
  });

  useEffect(() => {
    if (!selectedCategoryId && categories && categories.length > 0) {
      setSelectedCategoryId(String(categories[0].id));
    }
  }, [categories, selectedCategoryId]);

  const { data: values, isLoading: isValuesLoading } = useQuery({
    queryKey: ["type_value", selectedCategoryId],
    queryFn: async () => {
      const categoryId = Number(selectedCategoryId);
      const { data, error } = await supabase
        .from("type_value")
        .select("id, name, category_id")
        .eq("category_id", categoryId)
        .order("id");

      if (error) throw error;
      return data as TypeValue[];
    },
    enabled: !!selectedCategoryId,
  });

  const addMutation = useMutation({
    mutationFn: async (name: string) => {
      const categoryId = Number(selectedCategoryId);
      const { error } = await supabase.from("type_value").insert({
        name,
        category_id: categoryId,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["type_value", selectedCategoryId] });
      setNewValue("");
      toast.success("Value added successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, name }: { id: number; name: string }) => {
      const { error } = await supabase
        .from("type_value")
        .update({ name })
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["type_value", selectedCategoryId] });
      setEditingId(null);
      setEditName("");
      toast.success("Value updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from("type_value").delete().eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["type_value", selectedCategoryId] });
      toast.success("Value deleted successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleAdd = () => {
    const valueToAdd = newValue.trim();
    if (!selectedCategoryId) {
      toast.error("Please select a category");
      return;
    }
    if (!valueToAdd) {
      toast.error("Please enter a value");
      return;
    }
    addMutation.mutate(valueToAdd);
  };

  const handleEdit = (row: TypeValue) => {
    setEditingId(row.id);
    setEditName(row.name);
  };

  const handleSave = () => {
    const valueToSave = editName.trim();
    if (!valueToSave) {
      toast.error("Please enter a value");
      return;
    }

    if (editingId) {
      updateMutation.mutate({ id: editingId, name: valueToSave });
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditName("");
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <AppHeader />
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-between items-start gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Category & Type Values</h1>
            <p className="text-muted-foreground mt-1">
              Select a category to view and update related type values.
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Manage Values by Category</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium mb-2">Category</p>
                <Select value={selectedCategoryId} onValueChange={setSelectedCategoryId}>
                  <SelectTrigger>
                    <SelectValue placeholder={isCategoriesLoading ? "Loading categories..." : "Select category"} />
                  </SelectTrigger>
                  <SelectContent>
                    {categories?.map((category) => (
                      <SelectItem key={category.id} value={String(category.id)}>
                        {category.category_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <p className="text-sm font-medium mb-2">Add New Type Value</p>
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter new type value"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    maxLength={100}
                    onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                  />
                  <Button onClick={handleAdd} disabled={addMutation.isPending || !selectedCategoryId}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add
                  </Button>
                </div>
              </div>
            </div>

            {isValuesLoading ? (
              <p className="text-muted-foreground">Loading values...</p>
            ) : !selectedCategoryId ? (
              <p className="text-muted-foreground">Select a category to view values</p>
            ) : values?.length === 0 ? (
              <p className="text-muted-foreground">No values found for this category</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-20">ID</TableHead>
                    <TableHead>Type Value</TableHead>
                    <TableHead className="w-36">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {values?.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-mono">{row.id}</TableCell>
                      <TableCell>
                        {editingId === row.id ? (
                          <Input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            maxLength={100}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleSave();
                              if (e.key === "Escape") handleCancel();
                            }}
                          />
                        ) : (
                          row.name
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {editingId === row.id ? (
                            <>
                              <Button
                                size="sm"
                                onClick={handleSave}
                                disabled={updateMutation.isPending}
                              >
                                <Save className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="outline" onClick={handleCancel}>
                                <X className="h-4 w-4" />
                              </Button>
                            </>
                          ) : (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEdit(row)}
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => deleteMutation.mutate(row.id)}
                                disabled={deleteMutation.isPending}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CategoryTypeValues;