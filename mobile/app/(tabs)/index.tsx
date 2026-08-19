import { Text, StyleSheet, View } from 'react-native';
import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';

type Lead={
  _id:string;
  name:string;
  email:string;
  phone:string;
  metaLeadId:string;
}


export default function LeadScreen() {
const [leads, setLeads] = useState<Lead[]>([]);

useEffect(()=>{
  const socket = io('http://192.168.29.211:3000')
  socket.on('connect', ()=>{
    console.log("Connected to the server via socket.io", socket.id);
  });
  socket.on('new-lead', (lead:Lead) => {
    setLeads((currentLeads) => [lead, ...currentLeads]);
  });
  return ()=>{
    socket.disconnect();
  }
},[]);

useEffect(()=>{
  fetch('http://192.168.29.211:3000/api/leads')
  .then((response)=> response.json())
  .then((data)=>{
    setLeads(data);
  })
  .catch((error)=>{
    console.error("Error fetching leads:", error)
  }); 
}, []);

  return (
  <View style={styles.container}>
    <Text style={styles.title}>
      Lead Screen
    </Text>

    <View style={styles.emptyState}>
      {leads.length === 0 ? (
        <>
          <Text style={styles.emptyTitle}>
            No leads available
          </Text>

          <Text style={styles.emptyDescription}>
            New Leads will appear here automatically.
          </Text>
        </>
      ) : (
        leads.map((lead) => (
          <View key={lead._id}>
            <Text style={styles.emptyTitle}>
              {lead.name}
            </Text>

            <Text style={styles.emptyDescription}>
              {lead.email}
            </Text>

            <Text style={styles.emptyDescription}>
              {lead.phone}
            </Text>
            <Text style={styles.emptyDescription}>
              {lead.createdAt}
            </Text>
          </View>
        ))
      )}
    </View>
  </View>
);
}

const styles = StyleSheet.create({
  container:{
    flex:1,
    backgroundColor: "#F8FAFC",
    paddingTop: 64 ,
    paddingHorizontal: 24,
    alignItems:'center',
    justifyContent:'center',
  },
  title:{
    fontSize:50,
    fontWeight:"700",
    letterSpacing: -0.5,
    color: "#0F172A", 
    marginBottom: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.2,
    color: "#1E293B", 
    textAlign: "center",
  },
  emptyDescription: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: "#64748B", 
    textAlign: "center",
  },
})