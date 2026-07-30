import React, { useState, useEffect, useCallback } from "react";
import { Play, Plus, Trash2, LogOut, Lock, Users, BookOpen, X, Check, ChevronRight } from "lucide-react";
import { supabase } from "./supabaseClient";

const TOKENS = {
  ink: "#14231F",
  inkSoft: "#1E322C",
  paper: "#EEF1EA",
  gridLine: "#D7DCC9",
  teal: "#2F6F63",
  tealDeep: "#234F46",
  mustard: "#C9A227",
  text: "#1B2420",
  textSoft: "#4C5851",
  rust: "#B5502F",
  paperCard: "#F6F8F2",
};

const ADMIN_PASSWORD = "panel2026"; // cambiá esto por tu propia clave

function colLetter(n) {
  let s = "";
  n += 1;
  while (n > 0) {
    const rem = (n - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function toEmbedUrl(url) {
  if (!url) return "";
  const yt = url.match(/(?:youtu\.be\/|v=|shorts\/)([a-zA-Z0-9_-]{6,})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return url;
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');`;

export default function App() {
  const [data, setData] = useState({ courses: [], students: [] });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("inicio");

  const [studentUser, setStudentUser] = useState(null);
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");

  const [adminAuthed, setAdminAuthed] = useState(false);
  const [adminPass, setAdminPass] = useState("");
  const [adminError, setAdminError] = useState("");
  const [adminSubtab, setAdminSubtab] = useState("cursos");

  const [openCourseId, setOpenCourseId] = useState(null);
  const [openLessonId, setOpenLessonId] = useState(null);

  const [newCourseTitle, setNewCourseTitle] = useState("");
  const [newCourseDesc, setNewCourseDesc] = useState("");
  const [newLessonTitle, setNewLessonTitle] = useState({});
  const [newLessonUrl, setNewLessonUrl] = useState({});

  const [newStudentUser, setNewStudentUser] = useState("");
  const [newStudentPass, setNewStudentPass] = useState("");
  const [newStudentCourses, setNewStudentCourses] = useState([]);
  const [editingStudentId, setEditingStudentId] = useState(null);

  const [saveError, setSaveError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const { data: row, error } = await supabase
      .from("academy")
      .select("data")
      .eq("id", 1)
      .single();
    if (error || !row) {
      setData({ courses: [], students: [] });
    } else {
      setData(row.data || { courses: [], students: [] });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const persist = async (next) => {
    setData(next);
    const { error } = await supabase.from("academy").update({ data: next }).eq("id", 1);
    if (error) {
      setSaveError("No se pudo guardar. Revisá tu conexión o la configuración de Supabase.");
    } else {
      setSaveError("");
    }
  };

  const addCourse = () => {
    if (!newCourseTitle.trim()) return;
    const course = { id: uid(), title: newCourseTitle.trim(), description: newCourseDesc.trim(), lessons: [] };
    persist({ ...data, courses: [...data.courses, course] });
    setNewCourseTitle("");
    setNewCourseDesc("");
  };

  const deleteCourse = (id) => {
    const courses = data.courses.filter((c) => c.id !== id);
    const students = data.students.map((s) => ({ ...s, courseIds: s.courseIds.filter((cid) => cid !== id) }));
    persist({ ...data, courses, students });
  };

  const addLesson = (courseId) => {
    const title = (newLessonTitle[courseId] || "").trim();
    const url = (newLessonUrl[courseId] || "").trim();
    if (!title || !url) return;
    const courses = data.courses.map((c) =>
      c.id === courseId ? { ...c, lessons: [...c.lessons, { id: uid(), title, url }] } : c
    );
    persist({ ...data, courses });
    setNewLessonTitle({ ...newLessonTitle, [courseId]: "" });
    setNewLessonUrl({ ...newLessonUrl, [courseId]: "" });
  };

  const deleteLesson = (courseId, lessonId) => {
    const courses = data.courses.map((c) =>
      c.id === courseId ? { ...c, lessons: c.lessons.filter((l) => l.id !== lessonId) } : c
    );
    persist({ ...data, courses });
  };

  const resetStudentForm = () => {
    setNewStudentUser("");
    setNewStudentPass("");
    setNewStudentCourses([]);
    setEditingStudentId(null);
  };

  const saveStudent = () => {
    if (!newStudentUser.trim() || !newStudentPass.trim()) return;
    if (editingStudentId) {
      const students = data.students.map((s) =>
        s.id === editingStudentId
          ? { ...s, username: newStudentUser.trim(), password: newStudentPass.trim(), courseIds: newStudentCourses }
          : s
      );
      persist({ ...data, students });
    } else {
      if (data.students.some((s) => s.username === newStudentUser.trim())) {
        setSaveError("Ese usuario ya existe.");
        return;
      }
      const student = { id: uid(), username: newStudentUser.trim(), password: newStudentPass.trim(), courseIds: newStudentCourses };
      persist({ ...data, students: [...data.students, student] });
    }
    resetStudentForm();
  };

  const editStudent = (s) => {
    setEditingStudentId(s.id);
    setNewStudentUser(s.username);
    setNewStudentPass(s.password);
    setNewStudentCourses(s.courseIds);
  };

  const deleteStudent = (id) => {
    persist({ ...data, students: data.students.filter((s) => s.id !== id) });
    if (editingStudentId === id) resetStudentForm();
  };

  const toggleCourseForStudent = (id) => {
    setNewStudentCourses((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
  };

  const doLogin = () => {
    const s = data.students.find((st) => st.username === loginUser.trim() && st.password === loginPass);
    if (!s) {
      setLoginError("Usuario o contraseña incorrectos.");
      return;
    }
    setLoginError("");
    setStudentUser(s);
    setLoginPass("");
  };

  const doLogout = () => {
    setStudentUser(null);
    setOpenCourseId(null);
    setLoginUser("");
  };

  const doAdminLogin = () => {
    if (adminPass === ADMIN_PASSWORD) {
      setAdminAuthed(true);
      setAdminError("");
    } else {
      setAdminError("Clave incorrecta.");
    }
  };

  const cellRef = (i) => `${colLetter(i)}1`;
  const studentCourses = studentUser ? data.courses.filter((c) => studentUser.courseIds.includes(c.id)) : [];

  return (
    <div
      style={{
        fontFamily: "'IBM Plex Sans', sans-serif",
        color: TOKENS.text,
        background: TOKENS.ink,
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <style>{`
        ${FONT_IMPORT}
        * { box-sizing: border-box; }
        body { margin: 0; }
        .agrid {
          background-color: ${TOKENS.paper};
          background-image:
            linear-gradient(${TOKENS.gridLine} 1px, transparent 1px),
            linear-gradient(90deg, ${TOKENS.gridLine} 1px, transparent 1px);
          background-size: 28px 28px;
        }
        .cellcard {
          background: ${TOKENS.paperCard};
          border: 1px solid ${TOKENS.gridLine};
          transition: transform 0.12s ease, border-color 0.12s ease;
        }
        .cellcard:hover { border-color: ${TOKENS.teal}; transform: translateY(-2px); }
        .sheet-tab {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 13px;
          padding: 8px 18px 7px 18px;
          border-radius: 6px 6px 0 0;
          cursor: pointer;
          border: 1px solid transparent;
          border-bottom: none;
          user-select: none;
        }
        .sheet-tab.active { background: ${TOKENS.paper}; color: ${TOKENS.text}; border-color: ${TOKENS.gridLine}; }
        .sheet-tab.inactive { background: ${TOKENS.inkSoft}; color: #B9C4BC; }
        .fx-input {
          font-family: 'IBM Plex Mono', monospace;
          background: ${TOKENS.paperCard};
          border: 1px solid ${TOKENS.gridLine};
          border-radius: 4px;
          padding: 8px 10px;
          font-size: 13px;
          color: ${TOKENS.text};
          outline: none;
        }
        .fx-input:focus { border-color: ${TOKENS.teal}; }
        .btn-primary {
          background: ${TOKENS.teal}; color: white; border-radius: 6px; padding: 8px 16px;
          font-size: 13px; font-weight: 500; display: inline-flex; align-items: center; gap: 6px;
          border: none; cursor: pointer;
        }
        .btn-primary:hover { background: ${TOKENS.tealDeep}; }
        .btn-ghost {
          background: transparent; border: 1px solid ${TOKENS.gridLine}; color: ${TOKENS.textSoft};
          border-radius: 6px; padding: 7px 12px; font-size: 13px; display: inline-flex; align-items: center;
          gap: 6px; cursor: pointer;
        }
        .btn-ghost:hover { border-color: ${TOKENS.teal}; color: ${TOKENS.teal}; }
        .badge-ref {
          font-family: 'IBM Plex Mono', monospace; font-size: 11px; color: ${TOKENS.teal};
          background: ${TOKENS.paper}; border: 1px solid ${TOKENS.gridLine}; border-radius: 4px; padding: 1px 6px;
        }
      `}</style>

      <div style={{ background: TOKENS.ink, padding: "18px 24px 10px 24px", display: "flex", alignItems: "baseline", gap: "10px" }}>
        <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: "22px", color: TOKENS.paper, letterSpacing: "-0.02em" }}>
          Academia
        </span>
        <span className="badge-ref" style={{ background: TOKENS.inkSoft, borderColor: TOKENS.tealDeep, color: TOKENS.mustard }}>A1</span>
        <span style={{ color: "#9FB0A5", fontSize: "13px", fontFamily: "'IBM Plex Mono', monospace" }}>
          cursos de Excel y planillas — acceso por invitación
        </span>
      </div>

      <div style={{ display: "flex", gap: "4px", padding: "0 24px", background: TOKENS.ink }}>
        {[
          { id: "inicio", label: "Inicio" },
          { id: "alumno", label: "Alumno" },
          { id: "admin", label: "Panel" },
        ].map((t) => (
          <div key={t.id} className={`sheet-tab ${tab === t.id ? "active" : "inactive"}`} onClick={() => setTab(t.id)}>
            {t.label}
          </div>
        ))}
      </div>

      <div className="agrid" style={{ flex: 1, padding: "28px 24px" }}>
        {saveError && (
          <div style={{ background: "#F8E3DA", border: `1px solid ${TOKENS.rust}`, color: TOKENS.rust, padding: "8px 12px", borderRadius: "6px", marginBottom: "16px", fontSize: "13px" }}>
            {saveError}
          </div>
        )}

        {loading && <div style={{ color: TOKENS.textSoft, fontFamily: "'IBM Plex Mono', monospace", fontSize: "13px" }}>Cargando datos…</div>}

        {!loading && tab === "inicio" && (
          <div style={{ maxWidth: "560px" }}>
            <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: "26px", marginBottom: "8px" }}>Bienvenido/a</h1>
            <p style={{ color: TOKENS.textSoft, fontSize: "14px", lineHeight: 1.6, marginBottom: "18px" }}>
              Este es el catálogo de cursos. El acceso a cada curso se otorga de forma manual una vez confirmado el pago.
            </p>
            <div className="fx-input" style={{ display: "inline-flex", alignItems: "center", gap: "8px", marginBottom: "22px" }}>
              <span style={{ color: TOKENS.mustard }}>fx</span>
              <span>=CONTAR(cursos) → {data.courses.length}</span>
              <span style={{ color: TOKENS.gridLine }}>|</span>
              <span>=CONTAR(alumnos) → {data.students.length}</span>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button className="btn-primary" onClick={() => setTab("alumno")}>Soy alumno/a <ChevronRight size={14} /></button>
              <button className="btn-ghost" onClick={() => setTab("admin")}><Lock size={13} /> Panel administrador</button>
            </div>
          </div>
        )}

        {!loading && tab === "alumno" && !studentUser && (
          <div style={{ maxWidth: "380px" }}>
            <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: "20px", marginBottom: "14px" }}>Ingresar</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div className="fx-input" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ color: TOKENS.mustard }}>fx</span><span>=INGRESAR(usuario, clave)</span>
              </div>
              <input className="fx-input" placeholder="usuario" value={loginUser} onChange={(e) => setLoginUser(e.target.value)} />
              <input className="fx-input" type="password" placeholder="contraseña" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} onKeyDown={(e) => e.key === "Enter" && doLogin()} />
              {loginError && <div style={{ color: TOKENS.rust, fontSize: "12px" }}>{loginError}</div>}
              <button className="btn-primary" style={{ alignSelf: "flex-start" }} onClick={doLogin}>Entrar <ChevronRight size={14} /></button>
            </div>
          </div>
        )}

        {!loading && tab === "alumno" && studentUser && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
              <div>
                <span style={{ color: TOKENS.textSoft, fontSize: "13px" }}>Hola,</span>{" "}
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: "18px" }}>{studentUser.username}</span>
              </div>
              <button className="btn-ghost" onClick={doLogout}><LogOut size={13} /> Salir</button>
            </div>

            {!openCourseId && (
              <>
                {studentCourses.length === 0 && (
                  <div style={{ color: TOKENS.textSoft, fontSize: "13px" }}>Todavía no tenés cursos asignados. Escribile al administrador.</div>
                )}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "14px" }}>
                  {studentCourses.map((c, i) => (
                    <div key={c.id} className="cellcard" style={{ borderRadius: "6px", padding: "14px", cursor: "pointer" }} onClick={() => setOpenCourseId(c.id)}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                        <span className="badge-ref">{cellRef(i)}</span>
                        <BookOpen size={15} color={TOKENS.teal} />
                      </div>
                      <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: "15px", marginBottom: "4px" }}>{c.title}</div>
                      <div style={{ fontSize: "12px", color: TOKENS.textSoft }}>{c.lessons.length} lección{c.lessons.length !== 1 ? "es" : ""}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {openCourseId && (() => {
              const course = data.courses.find((c) => c.id === openCourseId);
              if (!course) return null;
              return (
                <div>
                  <button className="btn-ghost" style={{ marginBottom: "14px" }} onClick={() => { setOpenCourseId(null); setOpenLessonId(null); }}>← Volver a cursos</button>
                  <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: "19px", marginBottom: "4px" }}>{course.title}</h3>
                  {course.description && <p style={{ color: TOKENS.textSoft, fontSize: "13px", marginBottom: "16px" }}>{course.description}</p>}
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {course.lessons.map((l, idx) => (
                      <div key={l.id}>
                        <div className="cellcard" style={{ borderRadius: "6px", padding: "10px 14px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer" }} onClick={() => setOpenLessonId(openLessonId === l.id ? null : l.id)}>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <span className="badge-ref">{idx + 1}</span>
                            <span style={{ fontSize: "14px" }}>{l.title}</span>
                          </div>
                          <Play size={15} color={TOKENS.teal} />
                        </div>
                        {openLessonId === l.id && (
                          <div style={{ marginTop: "8px", borderRadius: "6px", overflow: "hidden", background: "#000" }}>
                            <iframe src={toEmbedUrl(l.url)} title={l.title} style={{ width: "100%", aspectRatio: "16/9", border: "none", display: "block" }} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
                          </div>
                        )}
                      </div>
                    ))}
                    {course.lessons.length === 0 && <div style={{ color: TOKENS.textSoft, fontSize: "13px" }}>Este curso todavía no tiene lecciones cargadas.</div>}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {!loading && tab === "admin" && !adminAuthed && (
          <div style={{ maxWidth: "380px" }}>
            <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: "20px", marginBottom: "14px" }}>Panel administrador</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div className="fx-input" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ color: TOKENS.mustard }}>fx</span><span>=ADMIN(clave)</span>
              </div>
              <input className="fx-input" type="password" placeholder="clave de administrador" value={adminPass} onChange={(e) => setAdminPass(e.target.value)} onKeyDown={(e) => e.key === "Enter" && doAdminLogin()} />
              {adminError && <div style={{ color: TOKENS.rust, fontSize: "12px" }}>{adminError}</div>}
              <button className="btn-primary" style={{ alignSelf: "flex-start" }} onClick={doAdminLogin}>Entrar <ChevronRight size={14} /></button>
            </div>
          </div>
        )}

        {!loading && tab === "admin" && adminAuthed && (
          <div>
            <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
              <button className="btn-ghost" style={adminSubtab === "cursos" ? { borderColor: TOKENS.teal, color: TOKENS.teal } : {}} onClick={() => setAdminSubtab("cursos")}><BookOpen size={13} /> Cursos</button>
              <button className="btn-ghost" style={adminSubtab === "alumnos" ? { borderColor: TOKENS.teal, color: TOKENS.teal } : {}} onClick={() => setAdminSubtab("alumnos")}><Users size={13} /> Alumnos</button>
            </div>

            {adminSubtab === "cursos" && (
              <div>
                <div className="cellcard" style={{ borderRadius: "6px", padding: "14px", marginBottom: "18px", maxWidth: "460px" }}>
                  <div style={{ fontSize: "13px", fontWeight: 500, marginBottom: "8px" }}>Nuevo curso</div>
                  <input className="fx-input" placeholder="Título del curso" value={newCourseTitle} onChange={(e) => setNewCourseTitle(e.target.value)} style={{ width: "100%", marginBottom: "8px" }} />
                  <input className="fx-input" placeholder="Descripción breve (opcional)" value={newCourseDesc} onChange={(e) => setNewCourseDesc(e.target.value)} style={{ width: "100%", marginBottom: "8px" }} />
                  <button className="btn-primary" onClick={addCourse}><Plus size={14} /> Agregar curso</button>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {data.courses.map((c, i) => (
                    <div key={c.id} className="cellcard" style={{ borderRadius: "6px", padding: "14px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <span className="badge-ref">{cellRef(i)}</span>
                          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600 }}>{c.title}</span>
                          <span style={{ fontSize: "12px", color: TOKENS.textSoft }}>({c.lessons.length} lecciones)</span>
                        </div>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button className="btn-ghost" onClick={() => setOpenCourseId(openCourseId === c.id ? null : c.id)}>{openCourseId === c.id ? "Cerrar" : "Gestionar lecciones"}</button>
                          <button className="btn-ghost" style={{ color: TOKENS.rust, borderColor: "#E3B8A6" }} onClick={() => deleteCourse(c.id)}><Trash2 size={13} /></button>
                        </div>
                      </div>

                      {openCourseId === c.id && (
                        <div style={{ marginTop: "14px", paddingTop: "14px", borderTop: `1px solid ${TOKENS.gridLine}` }}>
                          {c.lessons.map((l, idx) => (
                            <div key={l.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", fontSize: "13px" }}>
                              <span><span className="badge-ref">{idx + 1}</span> &nbsp;{l.title}</span>
                              <button className="btn-ghost" style={{ color: TOKENS.rust, borderColor: "#E3B8A6", padding: "4px 8px" }} onClick={() => deleteLesson(c.id, l.id)}><Trash2 size={12} /></button>
                            </div>
                          ))}
                          <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>
                            <input className="fx-input" placeholder="Título de la lección" value={newLessonTitle[c.id] || ""} onChange={(e) => setNewLessonTitle({ ...newLessonTitle, [c.id]: e.target.value })} style={{ flex: 1 }} />
                            <input className="fx-input" placeholder="Link de YouTube/Vimeo" value={newLessonUrl[c.id] || ""} onChange={(e) => setNewLessonUrl({ ...newLessonUrl, [c.id]: e.target.value })} style={{ flex: 1 }} />
                            <button className="btn-primary" onClick={() => addLesson(c.id)}><Plus size={14} /></button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {adminSubtab === "alumnos" && (
              <div>
                <div className="cellcard" style={{ borderRadius: "6px", padding: "14px", marginBottom: "18px", maxWidth: "460px" }}>
                  <div style={{ fontSize: "13px", fontWeight: 500, marginBottom: "8px" }}>{editingStudentId ? "Editar alumno" : "Nuevo alumno"}</div>
                  <input className="fx-input" placeholder="usuario" value={newStudentUser} onChange={(e) => setNewStudentUser(e.target.value)} style={{ width: "100%", marginBottom: "8px" }} />
                  <input className="fx-input" placeholder="contraseña" value={newStudentPass} onChange={(e) => setNewStudentPass(e.target.value)} style={{ width: "100%", marginBottom: "8px" }} />
                  <div style={{ fontSize: "12px", color: TOKENS.textSoft, marginBottom: "6px" }}>Cursos con acceso:</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "10px" }}>
                    {data.courses.map((c) => (
                      <div key={c.id} onClick={() => toggleCourseForStudent(c.id)} style={{ cursor: "pointer", fontSize: "12px", padding: "4px 10px", borderRadius: "20px", border: `1px solid ${newStudentCourses.includes(c.id) ? TOKENS.teal : TOKENS.gridLine}`, background: newStudentCourses.includes(c.id) ? TOKENS.teal : "transparent", color: newStudentCourses.includes(c.id) ? "white" : TOKENS.textSoft, display: "flex", alignItems: "center", gap: "4px" }}>
                        {newStudentCourses.includes(c.id) && <Check size={11} />}
                        {c.title}
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button className="btn-primary" onClick={saveStudent}>{editingStudentId ? "Guardar cambios" : "Agregar alumno"}</button>
                    {editingStudentId && <button className="btn-ghost" onClick={resetStudentForm}><X size={13} /> Cancelar</button>}
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {data.students.map((s) => (
                    <div key={s.id} className="cellcard" style={{ borderRadius: "6px", padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: "14px" }}>{s.username}</span>
                        <div style={{ fontSize: "12px", color: TOKENS.textSoft }}>
                          {s.courseIds.length === 0 ? "sin cursos asignados" : data.courses.filter((c) => s.courseIds.includes(c.id)).map((c) => c.title).join(", ")}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button className="btn-ghost" onClick={() => editStudent(s)}>Editar</button>
                        <button className="btn-ghost" style={{ color: TOKENS.rust, borderColor: "#E3B8A6" }} onClick={() => deleteStudent(s.id)}><Trash2 size={13} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
