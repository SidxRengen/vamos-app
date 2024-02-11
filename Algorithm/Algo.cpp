# include<bits/stdc++.h>
using namespace std;
const int N=200;
int certain_limit=3;
const int inf=1e18;

set<int> findE(int source, int destination, vector<pair<int, int>> g[], int n) {
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;
    vector<int> dist(n + 1, 1e9), parent(n + 1);

    for (int i = 1; i <= n; i++)
        parent[i] = i;

    dist[source] = 0;
    pq.push({0, source});

    while (!pq.empty()) {
        auto it = pq.top();
        pq.pop();
        int node = it.second;
        int dis = it.first;

        for (auto it : g[node]) {
            int adjNode = it.first;
            int edW = it.second;

            if (dis + edW < dist[adjNode]) {
                dist[adjNode] = dis + edW;
                pq.push({dis + edW, adjNode});
                parent[adjNode] = node;
            }
        }
    }

    set<int> path;
    if (dist[destination] == 1e9)
        return path;

    int node = destination;
    while (parent[node] != node) {
        path.insert(node);
        node = parent[node];
    }
    path.insert(source);

    reverse(path.begin(), path.end());
    return path;
}
int dij(int source,int destination,vector<pair<int,int>>g[],int n){
    priority_queue<pair<int,int>,vector<pair<int,int> >,greater<pair<int,int>>> pq;
	vector<int> distTo(n+1,INT_MAX);//1-indexed array for calculating shortest paths
	distTo[source] = 0;
	pq.push(make_pair(0,source));	// (dist,source)
	while( !pq.empty() ){
		int dist = pq.top().first;
		int prev = pq.top().second;
		pq.pop();
		vector<pair<int,int> >::iterator it;
		for( it = g[prev].begin() ; it != g[prev].end() ; it++){
			int next = it->first;
			int nextDist = it->second;
			if( distTo[next] > distTo[prev] + nextDist){
				distTo[next] = distTo[prev] + nextDist;
				pq.push(make_pair(distTo[next], next));
			}
		}
	}
    return distTo[destination];
}
int solve(int src,int dest,vector<pair<int,int>>g[],vector<deque<pair<int,int>>>&curr,vector<int>&runn,vector<deque<pair<int,int>>>&pend,vector<int>&loc,int vis[],int &aa){

    queue<int>q;
    for(int i=0;i<runn.size();i++){
        q.push(runn[i]);

    }
    int ans=1e5;
    int aoo=dij(src,dest,g,N);
    cout<<"aoo"<<" "<<aoo<<endl;
    while(!q.empty()){
        auto it=q.front();
        q.pop();

        if(vis[it]==1){
            continue;
        }
        else if(vis[it]!=1){
        vis[it]=1;
        if(pend[it].size()==0&&curr[it].size()==0){
        //     int dist[N]={inf};
             int tempp=dij(loc[it],src,g,N);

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

                s1=findE(loc[it],src,g,N);
               // int dis2[N]={inf};
                int dd2=dij(loc[it],src,g,N);
                cout<<"dd2"<<" <<dd2"<<endl;
                if(s1.find(u_des)!=s1.end()){

                     if(ans>dd2){
                        ans=dd2;
                        aa=it;
                     }

                }
                else if(s1.find(u_des)==s1.end()){
                      set<int>s2;
                    //  int dist10[N]={inf};int par2[N];
                      /*for(int i=0;i<N;i++){
                        par2[i]=i;
                      }*/
                      s2=findE(loc[it],u_des,g,N);
                      if(s2.find(src)!=s2.end()){
                          if(ans>dd2){
                          ans=dd2;
                          aa=it;
                         }

                      }





                }


              else{



          //      int dis1[N]={inf};
                int dd1=dij(loc[it],u_des,g,N);

              //  int dis3[N]={inf};
                int dd3=dij(src,u_des,g,N);

                if(dd2+dd3-dd1>certain_limit)continue;

                else{

                   // int dis5[N]={inf};int dd20=dij(loc[it],src,g,dis5,N);
                    if(dd2<ans){
                        ans=dd2;
                        aa=it;
                    }
                }
            }
        }


            else if(curr[it].size()==0){


                auto t=pend[it];
                auto pp=t.front();
                t.pop_front();
                int u_src=pp.first;
                int u_des=pp.second;


                set<int>s1;

                s1=findE(loc[it],u_src,g,N);

                int tempp=dij(loc[it],src,g,N);
                if(s1.find(src)!=s1.end()){


                            if(ans>tempp){
                                ans=tempp;
                                aa=it;

                            }
                }
                else if(s1.find(src)==s1.end()){

                   int primary=dij(loc[it],u_src,g,N);



                   vector<deque<pair<int,int>>>ves(1);

                   ves[0].push_back({u_src,u_des});vector<int>ronn(1);
                   ronn.push_back(0);
                   vector<deque<pair<int,int>>>pd(1);
                   int visi[1]={0};int aaa=-1;








                }



            }





        }







                    }


    }
    if(aa!=-1){
    auto it=pend[aa];
    it.push_back({src,dest});
    }
    //cout<<aa<<endl;
    return ans;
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
    g[10].push_back({9,1});
    g[10].push_back({11,1});
    g[11].push_back({10,1});
    g[11].push_back({4,1});
   // g[4].push_back({11,1});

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
    g[32].push_back({31,1});
    g[31].push_back({33,1});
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
    g[22].push_back({38,1});
    g[36].push_back({22,1});
    g[22].push_back({36,1});

    int src;int dest;
    cin>>src>>dest;
    vector<deque<pair<int,int>>>curr(3);
    vector<int>runn(3);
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
        deque<pair<int,int>>dq;
        int x;
        cin>>x;
        for(int j=0;j<x;j++){
            int y,z;
            cin>>y>>z;
            dq.push_back({y,z});
        }
        pend.push_back(dq);
    }
    for(int i=0;i<3;i++){
        cin>>runn[i];
    }

    vector<int>loc(3);int vis[N]={0};
    for(int i=0;i<3;i++)cin>>loc[i];int aa=-1;
    int ans=solve(src,dest,g,curr,runn,pend,loc,vis,aa);

    cout<<aa<<endl;
}
