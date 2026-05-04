import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Trash2, Edit2, Plus, Save, X, ArrowLeft } from "lucide-react";
import AppHeader from "@/components/AppHeader";

interface TypeItem {
  id: number;
  name: string;
  master_type_id: number;
  created_at: string;
}

interface MasterType {
  id: number;
  name: string;
}

const Types = () => {
  const { masterTypeId } = useParams<{ masterTypeId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");

  const masterTypeIdNum = parseInt(masterTypeId || "0", 10);

  const { data: masterType } = useQuery({
    queryKey: ["master_type", masterTypeIdNum],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("master_types")
        .select("*")
        .eq("id", masterTypeIdNum)
        .single();
      if (error) throw error;
      return data as MasterType;
    },
    enabled: !!masterTypeIdNum,
  });

  const { data: types, isLoading } = useQuery({
    queryKey: ["types", masterTypeIdNum],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("types")
        .select("*")
        .eq("master_type_id", masterTypeIdNum)
        .order("id");
      if (error) throw error;
      return data as TypeItem[];
    },
    enabled: !!masterTypeIdNum,
  });

  const addMutation = useMutation({
    mutationFn: async (name: string) => {
      const { error } = await supabase
        .from("types")
        .insert({ name, master_type_id: masterTypeIdNum });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["types", masterTypeIdNum] });
      setNewName("");
      toast.success("Type added successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, name }: { id: number; name: string }) => {
      const { error } = await supabase
        .from("types")
        .update({ name })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["types", masterTypeIdNum] });
      setEditingId(null);
      toast.success("Type updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from("types").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["types", masterTypeIdNum] });
      toast.success("Type deleted successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleAdd = () => {
    if (!newName.trim()) {
      toast.error("Please enter a name");
      return;
    }
    addMutation.mutate(newName.trim());
  };

  const handleEdit = (typeItem: TypeItem) => {
    setEditingId(typeItem.id);
    setEditName(typeItem.name);
  };

  const handleSave = () => {
    if (!editName.trim()) {
      toast.error("Please enter a name");
      return;
    }
    if (editingId) {
      updateMutation.mutate({ id: editingId, name: editName.trim() });
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditName("");
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />

      <div className="max-w-4xl mx-auto space-y-6 p-6">
        <div className="flex justify-between items-center">
          <div>
            <Button
              variant="ghost"
              className="mb-2"
              onClick={() => navigate("/master-types")}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Master Types
            </Button>
            <h1 className="text-3xl font-bold text-foreground">
              Types for: {masterType?.name || "Loading..."}
            </h1>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Add New Type</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Input
                placeholder={`Enter type name for ${masterType?.name || "..."}`}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                maxLength={50}
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              />
              <Button onClick={handleAdd} disabled={addMutation.isPending}>
                <Plus className="h-4 w-4 mr-2" />
                Add
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Types List</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-muted-foreground">Loading...</p>
            ) : types?.length === 0 ? (
              <p className="text-muted-foreground">No types found for this master type</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-20">ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead className="w-32">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {types?.map((typeItem) => (
                    <TableRow key={typeItem.id}>
                      <TableCell className="font-mono">{typeItem.id}</TableCell>
                      <TableCell>
                        {editingId === typeItem.id ? (
                          <Input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            maxLength={50}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleSave();
                              if (e.key === "Escape") handleCancel();
                            }}
                          />
                        ) : (
                          typeItem.name
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {editingId === typeItem.id ? (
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
                                onClick={() => handleEdit(typeItem)}
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => deleteMutation.mutate(typeItem.id)}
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

export default Types;
