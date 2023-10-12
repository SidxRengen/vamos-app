# include<bits/stdc++.h>
using namespace std;
const int N=200;
int certain_limit=3;
const int inf=1e18;

set<int> findE(int source,int destination,vector<pair<int,int>>g[],int dist[],int par[],int N){
    dist[source]=0;par[source]=source;
    priority_queue<pair<int,pair<int,int>>> q; //here first int is for distance and second int is for node and third int is for parent
    q.push({0,{source,source}});
    while(!q.empty()){
        auto it=q.top();
        q.pop();
        int node=it.second.first;
        int distt=it.first;int pari=it.second.first;
        for(auto child:g[node]){
            int child_node=child.first;
            int wt=child.second;
            if(wt+distt<dist[child_node]){
                par[child_node]=pari;
                dist[child_node]=distt+wt;
                q.push({dist[child_node],{child_node,par[child_node]}});
            }
        }
    }
    set<int>ans;
    int posi=destination;
    while(par[posi]!=posi){
        ans.insert(posi);
        posi=par[posi];
    }
    return ans;
}

int dij(int source,int destination,vector<pair<int,int>>g[],int dist[],int N){
    dist[source]=0;
    priority_queue<pair<int,int>> q; //here first int is for distance and second int is for node
    q.push({0,source});
    while(!q.empty()){
        auto it=q.top();
        q.pop();
        int node=it.second;
        int distt=it.first;
        for(auto child:g[node]){
            int child_node=child.first;
            int wt=child.second;
            if(wt+distt<dist[child_node]){
                dist[child_node]=distt+wt;
                q.push({dist[child_node],child_node});
            }
        }
    }
    return dist[destination];
}
int solve(int src,int dest,vector<pair<int,int>>g[],vector<deque<pair<int,int>>>&curr,vector<int>&runn,vector<deque<pair<int,int>>>&pend,vector<int>&loc){

    queue<int>q;
    for(int i=0;i<runn.size();i++){
        q.push(runn[i]);

    }
    int ans=1e8;int aa=-1;
    int dis0[N]={inf};
    int aoo=dij(src,dest,g,dis0,N);
    while(!q.empty()){
        auto it=q.front();
        q.pop();


        if(pend[it].size()==0&&curr[it].size()==0){
             int dist[N]={inf};
             int tempp=dij(loc[it],src,g,dist,N);

             if(ans>tempp){
                 ans=tempp;
                 aa=it;

               }
        }
        else if(pend[it].size()+curr[it].size()>=6){
            continue;
        }
        else{


            if(curr[it].size()>0){
                auto t=curr[it];
                auto pp=t.front();

                int u_des=pp.second;
                //wait for path checking
                set<int>s1;
                int dist9[N]={inf};int par1[N];
                for(int i=0;i<N;i++){
                    par1[i]=i;
                }
                s1=findE(loc[it],src,g,dist9,par1,N);
                int dis2[N]={inf};
                int dd2=dij(loc[it],src,g,dis2,N);
                if(s1.find(u_des)!=s1.end()){

                     if(ans>dd2){
                        ans=dd2;
                        aa=it;
                     }

                }
                else if(s1.find(u_des)==s1.end()){
                      set<int>s2;
                      int dist10[N]={inf};int par2[N];
                      for(int i=0;i<N;i++){
                        par2[i]=i;
                      }
                      s2=findE(loc[it],u_des,g,dist10,par2,N);
                      if(s2.find(src)!=s2.end()){
                          if(ans>dd2){
                          ans=dd2;
                          aa=it;
                    }

                 }








              else{



                int dis1[N]={inf};
                int dd1=dij(loc[it],u_des,g,dis1,N);

                int dis3[N]={inf};
                int dd3=dij(src,u_des,g,dis3,N);

                if(dd2+dd3-dd1>certain_limit&&dd1+dd3>ans)continue;

                else{

                    int dis5[N]={inf};int dd20=dij(loc[it],src,g,dis5,N);
                    if(dd20<ans){
                        ans=dd20;
                        aa=it;
                    }
                }
            }
        }
            }
            else if(curr[it].size()==0){
                auto t=pend[it];
                auto pp=t.front();
                int pend_sr=pp.first;
                int pend_des=pp.second;



               /* set<int>s3;
                int dis12[N]={inf};
                s1=findE(loc[it],src,g,dist12,N);
                int dis2[N]={inf};
                int dd2=dij(loc[it],src,g,dis2,N);
                if(s1.find(u_des)!=s1.end()){

                     if(ans>dd2){
                        ans=dd2;
                        aa=it;
                     }

                }
                else if(s1.find(u_des)==s1.end()){
                      set<int>s2;
                      int dis10[N]={inf};
                      s2=findE(loc[it],u_des,g,dist10,N);
                      if(s2.find(src)!=s2.end()){
                          if(ans>dd2){
                          ans=dd2;
                          aa=it;
                    }

                 }
                }






*/












                int dis6[N]={inf};
                int dd1=dij(loc[it],pend_sr,g,dis6,N);
                int dis7[N]={inf};
                int dd2=dij(loc[it],src,g,dis7,N);
                int dis8[N]={inf};
                int dd3=dij(src,pend_sr,g,dis8,N);
                if(dd2+dd3-dd1>certain_limit)continue;
                else{
                    if(dd2+aoo<ans){

                        ans=dd2+aoo;
                        aa=it;
                    }
                }

            }
        }
    }
    auto it=pend[aa];
    it.push_back({src,dest});
    return aa;
}

int main(){
    vector<pair<int,int>>g[N];
    g[0].push_back({1,1});
    g[1].push_back({0,1});
    g[1].push_back({2,1});
    g[2].push_back({1,1});
    g[2].push_back({3,1});
    g[3].push_back({2,1});
    g[3].push_back({4,1});
    g[4].push_back({3,1});
    g[4].push_back({5,1});
    g[5].push_back({4,1});
    g[5].push_back({6,1});
    g[6].push_back({5,1});
    g[6].push_back({7,1});
    g[7].push_back({6,1});
    g[7].push_back({8,1});
    g[8].push_back({7,1});
    g[8].push_back({9,1});
    g[9].push_back({8,1});
    g[9].push_back({10,1});
    g[10].push_back({11,1});
    g[11].push_back({10,1});
    g[11].push_back({12,1});
    g[12].push_back({11,1});
    g[12].push_back({13,1});
    g[13].push_back({12,1});
    g[13].push_back({14,1});
    g[14].push_back({13,1});
    g[14].push_back({15,1});
    g[15].push_back({14,1});
    g[15].push_back({16,1});
    g[16].push_back({15,1});
    g[16].push_back({17,1});
    g[17].push_back({16,1});
    g[17].push_back({18,1});
    g[18].push_back({17,1});
    g[18].push_back({19,1});
    g[19].push_back({18,1});
    g[19].push_back({20,1});
    g[20].push_back({19,1});
    g[20].push_back({21,1});
    g[21].push_back({20,1});
    g[21].push_back({22,1});
    g[22].push_back({21,1});
    g[22].push_back({23,1});
    g[23].push_back({22,1});
    g[23].push_back({24,1});
    g[24].push_back({23,1});
    g[24].push_back({25,1});
    g[25].push_back({24,1});
    g[25].push_back({26,1});
    g[26].push_back({25,1});
    g[26].push_back({27,1});
    g[27].push_back({26,1});
    g[27].push_back({28,1});
    g[28].push_back({27,1});
    g[28].push_back({29,1});
    g[29].push_back({28,1});
    g[29].push_back({30,1});
    g[30].push_back({29,1});
    g[30].push_back({31,1});
    g[31].push_back({32,1});
    g[31].push_back({33,1});
    g[32].push_back({31,1});
    g[33].push_back({31,1});
    g[33].push_back({34,1});
    g[34].push_back({33,1});
    g[34].push_back({35,1});
    g[35].push_back({34,1});
    g[35].push_back({36,1});
    g[36].push_back({35,1});
    g[36].push_back({37,1});
    g[37].push_back({36,1});
    g[37].push_back({38,1});
    g[38].push_back({37,1});
    g[38].push_back({22,1});
    g[36].push_back({22,1});
    g[22].push_back({38,1});
    g[22].push_back({36,1});

    int src;int dest;
    cin>>src>>dest;
    vector<deque<pair<int,int>>>curr(3);
    vector<int>runn(5);
    vector<deque<pair<int,int>>>pend(3);
    for(int i=0;i<3;i++){
        deque<pair<int,int>>dq;
        int x;
        cin>>x;
        for(int j=0;j<x;j++){
            int y,z;
            cin>>y>>z;
            dq.push_back({y,z});
        }
        curr.push_back(dq);
    }
    for(int i=0;i<3;i++){
        cin>>runn[i];
    }

    vector<int>loc(3);
    for(int i=0;i<3;i++)cin>>loc[i];
    int ans=solve(src,dest,g,curr,runn,pend,loc);

    cout<<ans<<endl;
}
